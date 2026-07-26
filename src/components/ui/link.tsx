import { createLink, type LinkComponent } from '@tanstack/react-router'
import { type VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ButtonLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> &
  VariantProps<typeof buttonVariants>

const ButtonLinkComponent = React.forwardRef<
  HTMLAnchorElement,
  ButtonLinkProps
>(({ className, variant = 'default', size = 'default', ...props }, ref) => {
  return (
    <a
      ref={ref}
      data-slot="button-link"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
})
ButtonLinkComponent.displayName = 'ButtonLink'

const CreatedButtonLink = createLink(ButtonLinkComponent)

const ButtonLink: LinkComponent<typeof ButtonLinkComponent> = (props) => {
  return <CreatedButtonLink preload="intent" {...props} />
}

export { ButtonLink }
