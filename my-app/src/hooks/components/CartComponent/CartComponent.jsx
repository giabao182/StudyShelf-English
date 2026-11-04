import React from 'react'
import { WrapperCartStyle, StyleNameProduct, 
    WrapperPriceText, 
    WrapperReportText, WrapperStyleTextSell,
} from './style.js';
import {
  StarFilled
} from '@ant-design/icons';

const CartComponent = (props) => {
    // 1. Thêm 'onClick' vào đây để nhận hàm chuyển trang từ cha
    const {  price, title, image, onClick } = props 
    
  return (
    <WrapperCartStyle
        hoverable
        // 2. Gắn sự kiện onClick vào thẻ bao ngoài cùng
        onClick={onClick}
        
        style={{ width: 240 }}
        styles={{
            header: { width: '240px', height: '240px' },
            body: { padding: '12px'}
        }}
        cover={
            <div>
                <img
                    alt={title}
                    src={image}
                    style={{
                        width: '100%',
                        height: '350px', // cố định chiều cao
                        display: 'block',
                        padding: 8,
                        boxSizing: 'border-box',
                        objectFit: 'cover', 
                        borderRadius: '4px'
                    }}
                />
            </div>
        }
    >
        <StyleNameProduct>
            {title}
        </StyleNameProduct>

        <WrapperReportText>
            <span style={{display: 'flex', alignItems: 'center', marginRight: '4px'}}>
                <span>4.96</span>
                <StarFilled style={{fontSize: '12px', color: 'yellow'}}/>
            </span>
            <WrapperStyleTextSell >
                | Đã bán 1000+
            </WrapperStyleTextSell>
        </WrapperReportText>

        <WrapperPriceText>
            {/* Format giá tiền cho đẹp */}
            <span style={{marginRight: '8px'}}> {price?.toLocaleString('vi-VN')} ₫ </span>
        </WrapperPriceText>
    </WrapperCartStyle>
  )
}

export default CartComponent