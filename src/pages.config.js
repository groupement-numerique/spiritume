import Home from './pages/Home';
import Assessment from './pages/Assessment';
import Checkout from './pages/Checkout';
import Results from './pages/Results';
import FAQ from './pages/FAQ';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Assessment": Assessment,
    "Checkout": Checkout,
    "Results": Results,
    "FAQ": FAQ,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};