import type { ProductKind } from './types';

export const productKinds: { value: ProductKind; label: string; prefix: string; types: string[] }[] = [
  { value: 'BUTTON', label: 'Buttons', prefix: 'BUTT', types: ['FOURHOLE', 'TWOHOLE', 'SHANK', 'COVERED', 'TOGGLE'] },
  { value: 'ZIPPER', label: 'Zippers', prefix: 'ZIP', types: ['METAL', 'COIL', 'INVISIBLE', 'MOLDED'] },
  { value: 'SNAP', label: 'Snap fasteners', prefix: 'SNAP', types: ['PRESS', 'PRONG', 'SEWON'] },
  { value: 'ELASTIC', label: 'Elastics', prefix: 'ELAS', types: ['WOVEN', 'KNITTED', 'BRAIDED'] },
  { value: 'LABEL', label: 'Labels', prefix: 'LABL', types: ['WOVEN', 'PRINTED', 'CARE'] },
  { value: 'TAPE', label: 'Tapes', prefix: 'TAPE', types: ['TWILL', 'GROSGRAIN', 'BINDING'] },
  { value: 'DRAWSTRING', label: 'Drawcords', prefix: 'CORD', types: ['COTTON', 'POLYESTER', 'ROUND'] },
  { value: 'HOOK', label: 'Hooks & eyes', prefix: 'HOOK', types: ['EYE', 'TROUSER'] },
  { value: 'EYELET', label: 'Eyelets', prefix: 'EYLT', types: ['METAL', 'PLASTIC'] },
  { value: 'RIVET', label: 'Rivets', prefix: 'RIVT', types: ['METAL', 'CAP'] },
  { value: 'BUCKLE', label: 'Buckles', prefix: 'BUCK', types: ['METAL', 'PLASTIC'] },
  { value: 'OTHER', label: 'Other accessories', prefix: 'OTHR', types: ['GENERAL'] },
];
