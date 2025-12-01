import styled from 'styled-components'
import ButtonComponent from '../../hooks/components/ButtonComponent/ButtonComponent'

export const WrapperTypeProducts = styled.div`
    display: flex;
    align-items: center;
    gap: 24px;
    justify-content: flex-start;
    height: 44px;
`

export const WrapperTitleText = styled.h2`
    margin-top: 40px;
    color: #333333;
    position: relative;
    z-index: 2;
    text-align: center;
`

export const WrapperButtonMore = styled(ButtonComponent)`
    &:hover {
        color: #fff;
        background: rgb(13, 92, 138);
    }
    width: 100%;
    text-align: center;
`

export const WrapperProduct = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
  flex-wrap: wrap;
`