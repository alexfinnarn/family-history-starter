// What a chapter or a page can use without importing it.
import Excerpt from '../components/Excerpt.astro';
import Link from '../components/Link.astro';
import Noted from '../components/Noted.astro';
import Scene from '../components/Scene.astro';
import Source from '../components/Source.astro';
import Wanted from '../components/Wanted.astro';

export const PARTS = { a: Link, Excerpt, Noted, Scene, Source, Wanted };
