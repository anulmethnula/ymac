export type Category = 'Men' | 'Women' | 'Kids';
export type Kind = 'Shoes' | 'Sandals' | 'Slippers';
export interface Product { code:string; category:Category; kind:Kind; name:string; image:string; color?:string; size?:string; material?:string; source:string; }
const product = (code:string,category:Category,kind:Kind,name:string,image:string,details:Partial<Product>={}):Product => ({code,category,kind,name,image,source:`https://ymacfootwear.com/product/${code}/`,...details});
// Product codes and categories from the existing public catalogue. Display names and artwork are illustrative.
export const products:Product[] = [
 product('2410','Men','Shoes','Everyday sneaker','men-shoe',{color:'Grey',size:'39–45'}),
 product('1060','Women','Slippers','Buckle slipper','women-slide',{color:'Maroon / beige',size:'36–40',material:'PVC synthetic upper and buckle'}),
 product('9250','Men','Sandals','Adjustable sandal','men-sandal',{color:'Blue',size:'40–44',material:'PVC synthetic material, webbing and buckle'}),
 product('2006','Kids','Slippers','Everyday slipper','kids-slide',{color:'Blue',size:'28–37',material:'PVC synthetic material and webbing'}),
 product('2301','Women','Shoes','Everyday shoe','women-shoe',{color:'Pink'}),
 product('2308','Kids','Shoes','Everyday shoe','kids-shoe',{color:'Black / beige'}),
 product('2411','Men','Shoes','Casual shoe','men-shoe-dark'),
 product('9009','Men','Slippers','Essential slipper','men-slide'),
 product('9247','Men','Slippers','Comfort slipper','men-slide'),
 product('9279','Men','Slippers','Daily slipper','men-slide'),
 product('1061','Women','Slippers','Casual slipper','women-slide'),
 product('1062','Women','Slippers','Daily slipper','women-slide'),
 product('1066','Women','Slippers','Essential slipper','women-slide'),
 product('1079','Women','Slippers','Comfort slipper','women-slide'),
 product('2302','Women','Shoes','Casual shoe','women-shoe'),
 product('2014','Kids','Slippers','Casual slipper','kids-slide'),
 product('2016','Kids','Slippers','Daily slipper','kids-slide'),
 product('2020','Kids','Slippers','Essential slipper','kids-slide'),
 product('2023','Kids','Slippers','Comfort slipper','kids-slide'),
 product('2025','Kids','Slippers','Play slipper','kids-slide'),
 product('2027','Kids','Slippers','Classic slipper','kids-slide'),
 product('2309','Kids','Shoes','Casual shoe','kids-shoe')
];
export const collections = [ {name:'Men',tag:'Everyday essentials',image:'men-shoe',number:'01'}, {name:'Women',tag:'Comfort meets style',image:'women-slide',number:'02'}, {name:'Kids',tag:'Made for little adventures',image:'kids-shoe',number:'03'} ] as const;
export const contact = {email:'supunaerosoft318@gmail.com',mobile:'+94770038414',phone:'+94112436372',address:'No. 318, K Cyril C Perera Mawatha, Kotahena, Colombo 13, Sri Lanka'};
export const media = (name:string) => `./media/${name}`;
