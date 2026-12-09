import React from 'react';
/** Progressive enhancement: nothing is hidden by default. Only visible elements animate.
 * Newly filtered / appended catalogue cards are observed, and reduced motion is respected.
 */
export function usePageMotion(root:React.RefObject<HTMLElement|null>){
 React.useEffect(()=>{
  const el=root.current;
  if(!el||!('IntersectionObserver' in window)||!('animate' in Element.prototype))return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(preference.matches)return;
  const seen=new WeakSet<Element>();
  const active=new Set<Animation>();
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const node=entry.target;observer.unobserve(node);
    if(preference.matches||!node.isConnected)continue;
    const siblings=Array.from(node.parentElement?.children||[]);
    const delay=Math.min(Math.max(siblings.indexOf(node),0),3)*55;
    const animation=node.animate([{opacity:.72,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:430,delay,easing:'cubic-bezier(.22,1,.36,1)'});
    active.add(animation);const clear=()=>active.delete(animation);animation.onfinish=clear;animation.oncancel=clear;
   }
  },{threshold:.12});
  const observe=()=>el.querySelectorAll('[data-motion]').forEach(node=>{if(!seen.has(node)){seen.add(node);observer.observe(node)}});
  const mutation=new MutationObserver(observe);
  observe();mutation.observe(el,{childList:true,subtree:true});
  const change=()=>{if(preference.matches){observer.disconnect();active.forEach(a=>a.cancel());active.clear()}};
  preference.addEventListener('change',change);
  return ()=>{mutation.disconnect();observer.disconnect();preference.removeEventListener('change',change);active.forEach(a=>a.cancel());active.clear()};
 },[root]);
}
