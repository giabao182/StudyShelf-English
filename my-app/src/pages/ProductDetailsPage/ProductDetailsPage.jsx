import React from 'react'
import { useNavigate, useParams } from 'react-router-dom' // 1. Import hook
import ProductDetailComponent from '../../hooks/components/ProductDetailComponent/ProductDetailComponent'

const ProductDetailsPage = () => {
  const { id } = useParams(); // 2. Lấy ID từ URL (ví dụ: /product-details/BOK001 -> id="BOK001")
  const navigate = useNavigate();

  return (
    <div style={{padding: '0 120px', background: '#efefef', minHeight: '100vh'}}>
      <h5 style={{ padding: '15px 0', fontSize: '16px' }}>
        <span 
            style={{ cursor: 'pointer', fontWeight: 'bold' }} 
            onClick={() => navigate('/')}
        >
            Trang chủ
        </span> 
        {' > '} Chi tiết sản phẩm
      </h5>
      
      {/* 3. Truyền ID xuống component con để nó gọi API */}
      <ProductDetailComponent idProduct={id} /> 
    </div>
  )
}

export default ProductDetailsPage