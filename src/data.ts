import { catalogue } from './catalogue';
export type Category = string;
export type Kind = 'Shoes' | 'Sandals' | 'Slippers';
export interface Product { id:string; code:string; category:Category; kind:Kind; name:string; image:string; imageSmall?:string; gallery?:string[]; description?:string; color?:string; size?:string; material?:string; source?:string; useCustomImage?:boolean; }
export let products = catalogue as Product[];
export let catalogueCategories = ['Men', 'Women', 'Kids'];

export async function loadPublishedCatalogue() {
  const response = await fetch('/api/catalogue', { signal: AbortSignal.timeout(5000) });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return false;
  const published = await response.json();
  if (!Array.isArray(published.products) || !Array.isArray(published.categories)) return false;
  products = published.products;
  catalogueCategories = published.categories;
  return true;
}
export const collections = [
{name:'Men',tag:'Footwear for every day',image:'/media/collections/men-editorial.webp',number:'01'},
{name:'Women',tag:'Everyday comfort and style',image:'/media/collections/women-editorial.webp',number:'02'},
{name:'Kids',tag:'Made for little adventures',image:'/media/collections/kids-editorial.webp',number:'03'}
] as const;
export const factoryPhoto='/media/heritage-factory-v2.webp';
export const contact={email:'supunaerosoft318@gmail.com',mobile:'+94770038414',phone:'+94112436372',address:'No. 318, K Cyril C Perera Mawatha, Kotahena, Colombo 13, Sri Lanka'};
export const media=(name:string)=>`${import.meta.env.BASE_URL}media/${name}`;
