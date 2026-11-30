import React from 'react'
import { STYLE_INTERNAL } from '@/styles/styleInternal';

const ButtonGeneric = ({
    as: Component = 'button',
    variant = 'button',
    className = '',
    children,
    disabled,
    ...props
}) => {
    const combinedClasses = `
    ${STYLE_INTERNAL[variant] || ''} 
    ${STYLE_INTERNAL.buttonBase || ''} 
    ${className}
    ${disabled ? 'transition-opacity opacity-50' : ''}
  `.trim().replace(/\s+/g, ' ');

    return (
        <Component
            className={combinedClasses}
            disabled={disabled}
            {...props}
        >
            {children}
        </Component>
    );
}

export default ButtonGeneric