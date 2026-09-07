import { customStyleSchema } from '../../../shared/customStyle';
import type { CustomStyleContent } from '../../../shared/customStyle';

export { customStyleSchema };
export const customStyleDefaultValues: CustomStyleContent = {
  name: '',
  description: '',
  palette: [
    { label: '', hex: '#FFFFFF', role: 'base' },
    { label: '', hex: '#CCCCCC', role: 'secondary' },
    { label: '', hex: '#888888', role: 'accent' },
  ],
  materials: [''],
  mood: '',
  prompt: '',
};
