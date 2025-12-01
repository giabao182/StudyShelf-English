import HomePage from "../pages/HomePage/HomePage";  
import ProductsPage from "../pages/ProductsPage/ProductsPage";
import OrderPage from "../pages/OrderPage/OrderPage";
import NotFoundPage from "../pages/NotFoundPage/NotFoundPage";
import TypeProductPage from "../pages/TypeProductPage/TypeProductPage";
import SignInPage from "../pages/SignInPage/SignInPage";
import SignUpPage from "../pages/SignUpPage/SignUpPage";
import ProductDetailsPage from "../pages/ProductDetailsPage/ProductDetailsPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage/ResetPasswordPage";
import ProfilePage from "../pages/ProfilePage/ProfilePage";
import AdminPage from "../pages/AdminPage/AdminPage";
import MyPhonePage from "../pages/MyPhonePage/MyPhonePage";
import CartPage from "../pages/CartPage/CartPage";
import MyOrderPage from "../pages/MyOrderPage/MyOrderPage";
import OrderDetailPage from "../pages/OrderDetailPage/OrderDetailPage";
import ReviewPage from "../pages/ReviewPage/ReviewPage";
import WishlistPage from "../pages/WishlistPage/WishlistPage";
import HistoryPage from '../pages/HistoryPage/HistoryPage';

export const routes = [
    {
        path: '/',
        element: HomePage,
        isShowHeader: true
    },
    {
        path: '/wishlist',
        element: WishlistPage,
        isShowHeader: true
    },
    {
        path: '/phones',
        element: MyPhonePage,
        isShowHeader: true
    },
    {
        path: '/cart',
        element: CartPage,
        isShowHeader: true
    },
    {
        path: '/history',
        element: HistoryPage,
        isShowHeader: true
    },
    {
        path: '/products',
        element: ProductsPage,
        isShowHeader: true
    },
    {
        path: '/my-order',
        element: MyOrderPage,
        isShowHeader: true
    },
    {
        path: '/orders',
        element: OrderPage,
        isShowHeader: true  
    },
    {
        path: '/type',
        element: TypeProductPage,
        isShowHeader: true
    },
    {
        path: '/profile',
        element: ProfilePage,
        isShowHeader: true
    },
    {
        path: '/sign-in',
        element: SignInPage,
        isShowHeader: false
    },
    {
        path: '/sign-up',
        element: SignUpPage,
        isShowHeader: false
    },
        {
        path: '/review',
        element: ReviewPage,
        isShowHeader: false
    },
    {
        path: '/my-order/:id', 
        element: OrderDetailPage,
        isShowHeader: true
    },
    {
        path: '/system/admin',
        element: AdminPage,
        isShowHeader: false,
        isPrivate: true
    },
    {
        path: '/forgot-password',
        element: ForgotPasswordPage,
        isShowHeader: false
    },
    {
        path: '/reset-password',
        element: ResetPasswordPage,
        isShowHeader: false
    },
    {
        path: '/product-details/:id',
        element: ProductDetailsPage,
        isShowHeader: true
    },
    {
        path: '*',
        element: NotFoundPage 
    }
];