import { type Country } from '../../../shared/countries';
import { type Id } from '../../_generated/dataModel';
import { type MutationCtx } from '../../_generated/server';
import { type SaveDesignProduct } from '../../designs/validators/saveDesignResult';
import {
  normalizeProductIdentity,
  type NormalizedProductIdentity,
} from './normalizeProductIdentity';

export interface NormalizedVerifiedProduct {
  product: SaveDesignProduct;
  identity: NormalizedProductIdentity;
}

export function normalizeVerifiedProduct(
  product: SaveDesignProduct,
): NormalizedVerifiedProduct {
  return {
    product,
    identity: normalizeProductIdentity(product.retailer, product.canonicalUrl),
  };
}

export async function upsertVerifiedProduct(
  ctx: MutationCtx,
  normalizedProduct: NormalizedVerifiedProduct,
  region: Country,
  now: number,
): Promise<Id<'products'>> {
  const { product, identity } = normalizedProduct;
  const existingProduct = await ctx.db
    .query('products')
    .withIndex('by_identityKey', (query) =>
      query.eq('identityKey', identity.identityKey),
    )
    .unique();
  const currentListing = {
    identityKey: identity.identityKey,
    retailer: product.retailer,
    retailerProductId: identity.retailerProductId,
    name: product.name,
    category: product.category,
    region,
    canonicalUrl: identity.canonicalUrl,
    imageUrl: product.imageUrl,
    dimensions: product.dimensions,
    price: product.price,
    currency: product.currency,
    availability: product.availability,
    active: product.availability !== 'unavailable',
    lastVerifiedAt: product.lastVerifiedAt,
    updatedAt: now,
  };

  if (existingProduct) {
    if (product.lastVerifiedAt >= existingProduct.lastVerifiedAt) {
      await ctx.db.patch(existingProduct._id, currentListing);
    }

    return existingProduct._id;
  }

  return await ctx.db.insert('products', currentListing);
}
