import { catalogue } from './catalogue';
export type Category = 'Men' | 'Women' | 'Kids';
export type Kind = 'Shoes' | 'Sandals' | 'Slippers';
export interface Product { id:string; code:string; category:Category; kind:Kind; name:string; image:string; color?:string; size?:string; material?:string; source?:string; }
export const products = catalogue as Product[];
export const collections = [
{name:'Men',tag:'Footwear for every day',image:'/media/collections/men-editorial.png',number:'01'},
{name:'Women',tag:'Everyday comfort and style',image:'/media/collections/women-editorial.png',number:'02'},
{name:'Kids',tag:'Made for little adventures',image:'/media/collections/kids-editorial.png',number:'03'}
] as const;
export const factoryPhoto='/media/heritage-factory-v2.webp';
export const contact={email:'supunaerosoft318@gmail.com',mobile:'+94770038414',phone:'+94112436372',address:'No. 318, K Cyril C Perera Mawatha, Kotahena, Colombo 13, Sri Lanka'};
export const media=(name:string)=>`${import.meta.env.BASE_URL}media/${name}`;
