export const Button = ({ variant = 'default', size = 'md', type = 'button', className = '', children, ...props }) => {
  const classes = ['btn'];
  if (variant !== 'default') classes.push(`btn--${variant}`);
  if (size === 'sm') classes.push('btn--sm');
  if (className) classes.push(className);
  return (
    <button type={type} className={classes.join(' ')} {...props}>
      {children}
    </button>
  );
};
