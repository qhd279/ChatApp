import React from 'react';

const Avatar = ({ src, name, size = 'medium', className = '', onClick }) => {
  const getFirstLetter = (name) => {
    if (!name) return '?';
    const names = name.trim().split(' ');
    const lastWord = names[names.length - 1];
    return lastWord.charAt(0).toUpperCase();
  };

  // Tạo màu từ string (ổn định)
  const stringToColor = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    const h = hash % 360;
    return `hsl(${h}, 60%, 60%)`;
  };

  const sizeClass =
    size === 'large' ? 'large' : size === 'small' ? 'small' : '';

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`avatar-img ${sizeClass} ${className}`}
        onClick={onClick}
      />
    );
  }

  return (
    <div
      className={`avatar-placeholder ${sizeClass} ${className}`}
      onClick={onClick}
      style={{
        backgroundColor: stringToColor(name || 'unknown'),
        color: '#fff',
      }}
    >
      {getFirstLetter(name)}
    </div>
  );
};

export default Avatar;