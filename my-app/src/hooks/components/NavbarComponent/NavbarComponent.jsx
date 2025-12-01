import React from 'react'
import { WrapperContent, WrapperLabelText, WrapperTextPrice, WrapperTextValue } from './style.js';
import { Checkbox, Rate } from 'antd';

const NavbarComponent = () => {
    const onChange = () => {}
    const renderContent = (type, options) => {
        // Add any dynamic content or logic here if needed in the future
        switch(type) {
            case 'text':
                return(
                    options.map((option) => (
                    <WrapperTextValue key={option}>{option}</WrapperTextValue>
                )));
            case 'checkbox':
                return (
                    <Checkbox.Group style={{ width: '100%', display:'flex', flexDirection: 'column', gap: '12px' }} onChange={onChange}>
                        {options.map((option) => {
                            return(
                                <Checkbox style={{marginLeft: 0}} value={option.value}>{option.label}</Checkbox>
                            )
                        })}
                </Checkbox.Group>
                );
            case 'star':
                return (
                        options.map((option) => {
                            return(
                                <div style={{display:'flex', gap: '4px'}}>
                                    <Rate style={{fontsize: '12px'}} disabled defaultValue={option}/>
                                    <span>
                                        {`từ ${option} sao`}
                                    </span>
                                </div>
                            )
                        })
                );  
            case 'price':
                return (
                    options.map((option) => {
                        return(
                            <WrapperTextPrice>
                                {option}
                            </WrapperTextPrice>            
                        )
                    })
                );
            default:   
                return {};
        }
    }

    return (
    <div style={{backgroundColor: '#fff'}}>
        <WrapperLabelText>
            Navbar Component
        </WrapperLabelText>
        
        <WrapperContent>
            {renderContent('text', ['Home', 'Products', 'About Us', 'Contact'])}
        </WrapperContent>
            
    </div>
  )
}

export default NavbarComponent