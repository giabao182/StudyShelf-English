import HomePage from '../pages/HomePage/HomePage';
import ProductsPage from '../pages/ProductsPage/ProductsPage';
import OrderPage from '../pages/OrderPage/OrderPage';
import NotFoundPage from '../pages/NotFoundPage/NotFoundPage';
import TypeProductPage from '../pages/TypeProductPage/TypeProductPage';
import SignInPage from '../pages/SignInPage/SignInPage';
import SignUpPage from '../pages/SignUpPage/SignUpPage';
import ProductDetailsPage from '../pages/ProductDetailsPage/ProductDetailsPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage/ResetPasswordPage';
import ProfilePage from '../pages/ProfilePage/ProfilePage';
import AdminPage from '../pages/AdminPage/AdminPage';
import MyPhonePage from '../pages/MyPhonePage/MyPhonePage';
import CartPage from '../pages/CartPage/CartPage';
import MyOrderPage from '../pages/MyOrderPage/MyOrderPage';
import OrderDetailPage from '../pages/OrderDetailPage/OrderDetailPage';
import ReviewPage from '../pages/ReviewPage/ReviewPage';
import WishlistPage from '../pages/WishlistPage/WishlistPage';
import HistoryPage from '../pages/HistoryPage/HistoryPage';
import LearningProfilePage from '../pages/LearningProfilePage/LearningProfilePage';
import RecommendationPage from '../pages/RecommendationPage/RecommendationPage';
import BundlePage from '../pages/BundlePage/BundlePage';
import IntegrationPage from './IntegrationPage';

const publicPage = (path, element) => ({ path, element, isShowHeader: true });
export const routes = [
    publicPage('/', HomePage), publicPage('/products', ProductsPage), publicPage('/type', TypeProductPage),
    publicPage('/product-details/:id', ProductDetailsPage), publicPage('/cart', CartPage),
    publicPage('/orders', OrderPage), publicPage('/my-order', MyOrderPage), publicPage('/my-order/:id', OrderDetailPage),
    publicPage('/profile', ProfilePage), publicPage('/phones', MyPhonePage),
    publicPage('/wishlist', WishlistPage), publicPage('/history', HistoryPage), publicPage('/review', ReviewPage),
    publicPage('/learning-profile', LearningProfilePage),
    publicPage('/recommendations', RecommendationPage),
    publicPage('/bundles/:id', BundlePage),
    { path: '/sign-in', element: SignInPage, isShowHeader: false },
    { path: '/sign-up', element: SignUpPage, isShowHeader: false },
    { path: '/forgot-password', element: ForgotPasswordPage, isShowHeader: false },
    { path: '/reset-password', element: ResetPasswordPage, isShowHeader: false },
    { path: '/system/admin', element: AdminPage, isShowHeader: false, isPrivate: true },
    { path: '*', element: NotFoundPage, isShowHeader: false },
];
