import {Row} from 'antd'
import styled from 'styled-components'

export const WrapperHeader = styled(Row)`
    padding: 10px 120px;
    background-color: rgb(26, 148, 255);
    align-items: center;
    gap: 16px;
    flex-wrap: nowrap;
`

export const WrapperTextHeader = styled.span`
    color: white;
    font-size: 18px;
    font-weight: bold;
    text-align: left;
`

export const WrapperHeaderAccount = styled.div`
    display: flex;
    align-items: center;
    color: #fff;
    gap: 10px;
`

export const WrapperTextHeaderSmall = styled.span`
    display: flex;
    align-items: center;
    color: white;
    font-size: 12px;
    white-space: nowrap;
`

export const WrapperBorderCursor = styled.div`
    &:hover {   
        display: flex; 
        align-items: center;
        background: rgb(190, 190, 190);
        cursor: pointer;
        border: none;
        border-radius: 4px; 
    }
    display: flex; 
    align-items: center;
    justify-content: center;
`