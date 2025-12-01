import { Col } from 'antd'
import styled from 'styled-components'


export const WrapperProduct = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
  flex-wrap: wrap;
`

export const WrapperNavbar = styled(Col)`
  margin-top: 20px; 
  background: #fff;
  margin-right: 10px;
  padding: 10px;
  padding-top: 0;
  border-radius: 4px;
  height: fit-content;
  width: 200px;
`
export const Loading = styled.div`
  textAlign: 'center',
  padding: '50px',
  background: '#fff',
  borderRadius: '6px',
  marginLeft: '10px',
  fontSize: '18px',
  color: '#666'
`

export const WrapperTypeProducts = styled.div`
    display: flex;
    align-items: center;
    gap: 24px;
    justify-content: flex-start;
    height: 44px;
`
