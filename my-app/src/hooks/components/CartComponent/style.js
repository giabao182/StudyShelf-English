import styled from 'styled-components';
import { Card } from 'antd';

export const WrapperCartStyle = styled(Card)`
    width: 240px;
    & img {
        width: 240px;
        height: 240px;
    }
    position: relative;
   
`

export const StyleNameProduct = styled.div`
    font-weight: 600;
    font-size: 16px;
    line-height: 15px;
    color: rgb(56, 56, 61);
`

export const WrapperReportText = styled.div`
    font-size: 10px;
    color: rgb(128, 128, 137);
    display: flex;
    align-items: center;
    margin: 6px 0 0px;
`

export const WrapperPriceText = styled.div`
    color: rgb(255, 66, 78);
    font-weight: 500;
    font-size: 16px;
`

export const WrapperBlockProduct = styled.div`
    color: #2489F4;
    display: flex;
    font-size: 12px;
    font-weight: 500;
    border-radius: 4px;
    -moz-border-radius: 4px;
    -webkit-border-radius: 4px;
    position: absolute;
    right: inherit;
    bottom: inherit;
    left: 0px;
    top: 0px;
    margin: -10px;
    padding: 4px 8px;
    background-color: #C9F0FF;
`

export const WrapperStyleTextSell = styled.span`
    font-size: 15px;
    line-height: 24px;
    color: rgb(120, 120, 120);
`