const $=s=>document.querySelector(s), root=document.documentElement;
const stage=$('#stage'), cv=$('#art'), g=cv.getContext('2d'), names=$('#names'), skip=$('#skip'), end=$('#end'), cover=$('#cover'), words=$('#title .words');
const secs=[...document.querySelectorAll('section.part')];
