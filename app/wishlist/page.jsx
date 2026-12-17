import Header from '../../components/Header';
import Footer from '../../components/Footer';
import WishlistContent from './WishlistContent';
import {getSiteContent} from '../../lib/site-content';
export const dynamic='force-dynamic';
export default async function WishlistPage(){const {categories}=await getSiteContent();return <><Header categories={categories}/><WishlistContent/><Footer categories={categories}/></>}
