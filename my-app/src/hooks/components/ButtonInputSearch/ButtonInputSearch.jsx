import React from 'react'
import { SearchOutlined } from '@ant-design/icons'
import InputComponent from '../InputComponent/InputComponent'
import ButtonComponent from '../ButtonComponent/ButtonComponent'

const ButtonInputSearch = (props) => {
    const { size, placeholder, textButton,
        bordered, backgroundColorButton = 'rgb(13, 92, 182)',
        colorButton = '#fff'
    } = props
  return (
    <div style={{display: 'flex'}}>
        <InputComponent 
            size={size} 
            placeholder={placeholder} 
            bordered={bordered}
            style={{
                backgroundColor: '#fff'
            }}
            {...props}
        />
        <ButtonComponent
            size={size} 
            icon={<SearchOutlined />}
            styleButton={{
                backgroundColor: backgroundColorButton,
                color: '#fff',
                border: "1px solid #d9d9d9",
                borderRadius: "0 4px 4px 0",   // ← bo góc bên phải
                height: 40
            }}
            textButton={textButton}
            styleTextButton={{color: colorButton}}
        />
    </div>
  )
}

export default ButtonInputSearch