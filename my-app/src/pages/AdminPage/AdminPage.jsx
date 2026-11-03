import React from 'react';
import { useSearchParams } from 'react-router-dom';
import HeaderComponent from '../../hooks/components/HeaderComponents/HeaderComponent';
import AdminProduct from '../../hooks/components/AdminProduct/AdminProduct';
import AdminUser from '../../hooks/components/AdminUser/AdminUser';
import AdminOrder from '../../hooks/components/AdminOrder/AdminOrder';
import AdminShipping from '../../hooks/components/AdminShipping/AdminShipping';
import { getMetadataPage } from '../../Routes/IntegrationPage';
import { RequestState } from '../../components/ui/Storefront';

const tabs = { product: 'Sách và danh mục', learning: 'Thông tin học tập', order: 'Đơn hàng', shipping: 'Giao vận', user: 'Người dùng' };
export default function AdminPage() {
    const [params, setParams] = useSearchParams();
    const key = Object.hasOwn(tabs, params.get('tab')) ? params.get('tab') : 'product';
    const Learning = getMetadataPage();
    const components = { product: <AdminProduct />, user: <AdminUser />, order: <AdminOrder />, shipping: <AdminShipping />, learning: Learning ? <Learning /> : <RequestState title="Thông tin học tập đang được bổ sung">Bạn có thể quản lý thông tin bán sách ở mục Sách và danh mục.</RequestState> };
    return <><HeaderComponent isHiddenSearch isHiddenCart /><main id="main-content" className="ss-container ss-admin"><nav aria-label="Quản trị cửa hàng" className="ss-admin-nav">{Object.entries(tabs).map(([id, label]) => <button key={id} type="button" aria-current={key === id ? 'page' : undefined} onClick={() => setParams({ tab: id })}>{label}</button>)}</nav><section className="ss-admin-content" aria-label={tabs[key]}>{components[key]}</section></main></>;
}
