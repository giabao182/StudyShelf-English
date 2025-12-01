import React from 'react'
import TypeProduct from '../../hooks/components/TypeProduct/TypeProduct'
import { WrapperTypeProducts, WrapperTitleText, WrapperButtonMore, WrapperProduct } from './style'
import SliderComponent from '../../hooks/components/SliderComponent/SliderComponent'
import Slider1 from '../../assets/images/Slider1.jpg'
import Slider2 from '../../assets/images/Slider2.jpg'
import Slider3 from '../../assets/images/Slider3.jpg'
import Slider4 from '../../assets/images/Slider4.jpg'
import CartComponent from '../../hooks/components/CartComponent/CartComponent'
import { useQuery } from '@tanstack/react-query'
import * as ProductService from '../../Services/ProductService'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

const HomePage = () => {
  const product = useSelector((state) => state.product)
  const arr = ['Sách Ngoại Văn', 'Sách Thiếu Nhi', 'Sách Giáo Khoa', 'Sách Kinh Tế', 'Sách Khoa Học Công Nghệ', 'Truyện Tranh Manga', 'Ebook', 'Danh Mục Khác']
  const [visibleCount, setVisibleCount] = useState(10);
  const navigate = useNavigate();
  const fetchProductAll = async () =>{
    const res = await ProductService.getAllProducts();
    return res
  }

  const { data: products} = useQuery({
    queryKey: ['products'],
    queryFn: fetchProductAll,
    retry: 3,
    retryDelay: 1000,
    staleTime: 5000
  })

  console.log('data',product);

  const displayedProducts = products?.slice(0, visibleCount);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 10);
  };

  return (
    <div>
    <div style={{width: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'center'}}>
      <WrapperTypeProducts>
        {arr.map((item) => {
          return (
            <TypeProduct name={item} key={item}/>
          )
        })}
      </WrapperTypeProducts>
    </div>
      <div className='body' style={{width: '100%', backgroundColor: '#efefef'}}>
        <div id="container" style={{ width: '1280px', margin: '0 auto', height: '100%' }}>
          <SliderComponent arrImages = {[Slider1, Slider2, Slider3, Slider4]} />
          <div>
            <WrapperTitleText>
              SÁCH MỚI PHÁT HÀNH
            </WrapperTitleText>
          </div>
          <WrapperProduct>
            {displayedProducts?.map(product => (
              <CartComponent
                key={product.Book_ID}
                bookId={product.Book_ID}
                countInStock={product.Stock_quantity}
                description={product.Collection_Description}
                price={product.Price}
                title={product.Title}
                collection={product.Collection_Name}
                image={product.Cover_URL}
                category={product.Categories?.join(', ')}
                onClick={() => navigate(`/product-details/${product.Book_ID}`)}
              />
            ))}
          </WrapperProduct>
          <div style={{width: '100%', display: 'flex', marginTop: '50px',  alignItems: 'center', justifyContent: 'center', gap: '20px'}}> 
          {products && visibleCount < products.length && (
            <WrapperButtonMore
              textButton="Xem thêm"
              type="outline"
              styleButton={{
                border: '1px solid rgb(11, 116, 229)',
                color: 'rgb(11, 116, 229)',
                width: '240px',
                height: '38px',
                borderRadius: '4px',
                margin: '20px auto',
                display: 'block'
              }}
              onClick={handleLoadMore}
            />
          )}
          </div>
          <div>
            <WrapperTitleText>
              SÁCH BÁN CHẠY
            </WrapperTitleText>
          </div>
         <WrapperProduct>
            {displayedProducts?.map(product => (
              <CartComponent
                key={product.Book_ID}
                bookId={product.Book_ID}
                countInStock={product.Stock_quantity}
                description={product.Collection_Description}
                price={product.Price}
                title={product.Title}
                collection={product.Collection_Name}
                image={product.Cover_URL}
                category={product.Categories?.join(', ')}
                onClick={() => navigate(`/product-details/${product.Book_ID}`)}
              />
            ))}
          </WrapperProduct>
          <div style={{width: '100%', display: 'flex', marginTop: '50px',  alignItems: 'center', justifyContent: 'center', gap: '20px'}}> 
          {products && visibleCount < products.length && (
            <WrapperButtonMore
              textButton="Xem thêm"
              type="outline"
              styleButton={{
                border: '1px solid rgb(11, 116, 229)',
                color: 'rgb(11, 116, 229)',
                width: '240px',
                height: '38px',
                borderRadius: '4px',
                margin: '20px auto',
                display: 'block'
              }}
              onClick={handleLoadMore}
            />
          )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage