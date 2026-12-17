const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];

// Header + mobile menu
const header = $('.header-section')!, nav = $('.nav-wrap')!, overlay = $('.overlay')!, open = $('.menu-bar')!;
const stick = () => header.classList.toggle('mobile-stick', scrollY >= 40);
addEventListener('scroll', stick, { passive: true }); stick();
const menu = (on: boolean) => { nav.classList.toggle('active', on); overlay.classList.toggle('active', on); open.setAttribute('aria-expanded', String(on)); (on ? $('.close-icon')! : open).focus(); };
open.addEventListener('click', () => menu(true));
$('.close-icon')!.addEventListener('click', () => menu(false)); overlay.addEventListener('click', () => menu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('active')) menu(false); });

// Scroll reveal
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('aos-animate'); io.unobserve(e.target); } }), { rootMargin: '80px 0px -30px' });
$$('[data-aos]').forEach((e) => io.observe(e));

// Lightbox: any <a data-lightbox="group">
const box = $<HTMLDialogElement>('.lightbox')!, stage = $('.lightbox__stage')!;
let group: HTMLElement[] = [], at = 0;
const show = (i: number) => {
  at = (i + group.length) % group.length;
  const a = group[at] as HTMLAnchorElement, video = a.dataset.type === 'iframe';
  const el = document.createElement(video ? 'iframe' : 'img') as HTMLImageElement & HTMLIFrameElement;
  if (video) { el.allow = 'autoplay; fullscreen'; el.title = 'Video'; el.referrerPolicy = 'strict-origin-when-cross-origin'; } else el.alt = a.querySelector('img')?.alt ?? '';
  el.src = a.href; stage.replaceChildren(el);
  $$('.lightbox__prev,.lightbox__next').forEach((b) => (b.hidden = group.length < 2));
};
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLElement>('a[data-lightbox]'); if (!a) return;
  e.preventDefault();
  group = $$(`a[data-lightbox="${a.dataset.lightbox}"]`).filter((x) => !x.closest('[aria-hidden="true"]'));
  show(Math.max(0, group.findIndex((x) => (x as HTMLAnchorElement).href === (a as HTMLAnchorElement).href))); box.showModal();
});
$('.lightbox__close')!.addEventListener('click', () => box.close());
$('.lightbox__prev')!.addEventListener('click', () => show(at - 1)); $('.lightbox__next')!.addEventListener('click', () => show(at + 1));
stage.addEventListener('click', (e) => { if (e.target === stage) box.close(); });
box.addEventListener('close', () => stage.replaceChildren());
box.addEventListener('keydown', (e) => { if (group.length > 1 && e.key === 'ArrowLeft') show(at - 1); if (group.length > 1 && e.key === 'ArrowRight') show(at + 1); });

// "Load more" lists: cards beyond the first page carry [hidden]
$$('[data-load-more]').forEach((b) => b.addEventListener('click', () => {
  const rest = $$(`#${b.dataset.loadMore} > [hidden]`), n = 9;
  rest.slice(0, n).forEach((c) => (c.hidden = false)); if (rest.length <= n) b.parentElement!.hidden = true;
}));
