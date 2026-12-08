import { catalogue } from './catalogue';
export type Category = 'Men' | 'Women' | 'Kids';
export type Kind = 'Shoes' | 'Sandals' | 'Slippers';
export interface Product { id:string; code:string; category:Category; kind:Kind; name:string; image:string; color?:string; size?:string; material?:string; source?:string; }
export const products = catalogue as Product[];
export const collections = [
{name:'Men',tag:'Footwear for every day',image:'https://ymacfootwear.com/wp-content/uploads/2025/04/box1.jpg',number:'01'},
{name:'Women',tag:'Everyday comfort and style',image:'https://ymacfootwear.com/wp-content/uploads/2025/04/box2.jpg',number:'02'},
{name:'Kids',tag:'Made for little adventures',image:'https://ymacfootwear.com/wp-content/uploads/2025/04/box3.jpg',number:'03'}
] as const;
export const factoryPhoto='https://ymacfootwear.com/wp-content/uploads/2025/04/WhatsApp-Image-2025-04-22-at-6.00.32-PM-1.jpeg';
export const contact={email:'supunaerosoft318@gmail.com',mobile:'+94770038414',phone:'+94112436372',address:'No. 318, K Cyril C Perera Mawatha, Kotahena, Colombo 13, Sri Lanka'};
export const media=(name:string)=>`${import.meta.env.BASE_URL}media/${name}`;
