import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
export default function Logo() {
  return <Link to="/" className="brand"><span className="brand__icon"><BookOpen size={19} /></span><span>{"peer"}<span className="brand__strong">{"learning"}</span></span></Link>;
}
export function Button({
  children,
  kind = 'primary',
  ...props
}) {
  return <button className={`button button--${kind}`} {...props}>{children}</button>;
}
export function PageHead({
  eyebrow,
  title,
  desc,
  action
}) {
  return <div className="page-head"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-head__desc">{desc}</p></div>{action && <div className="page-head__action">{action}</div>}</div>;
}
export function Empty({
  title,
  description,
  action
}) {
  return <div className="empty-state"><div className="empty-state__mark">{"\u2733"}</div><h3>{title}</h3><p>{description}</p>{action}</div>;
}
