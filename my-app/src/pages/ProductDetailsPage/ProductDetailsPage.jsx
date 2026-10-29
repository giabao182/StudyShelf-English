import React from 'react';
import { useParams } from 'react-router-dom';
import ProductDetailComponent from '../../hooks/components/ProductDetailComponent/ProductDetailComponent';
export default function ProductDetailsPage() { const { id } = useParams(); return <ProductDetailComponent key={id} idProduct={id} />; }
