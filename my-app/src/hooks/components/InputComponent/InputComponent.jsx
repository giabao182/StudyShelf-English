import React from 'react'
import { Input } from 'antd'

const InputComponent = ({ size, placeholder, bordered, style, ...rests }) => {
  return (
        <Input 
            size={size} 
            placeholder={placeholder} 
            style={{
                backgroundColor: '#fff'  ,    
                border: "1px solid #d9d9d9",
                borderRight: "none",
                borderRadius: "4px 0 0 4px",   // ← bo góc bên trái
                height: 40
            }}
            {...rests}
        />
  )
}

export default InputComponent