import { ReactNode } from 'react';

export function PageHeader({ crumb, title, subtitle, actions }: {
  crumb: string; title: string; subtitle?: ReactNode; actions?: ReactNode;
}) {
  return (
    <div>
      <div className="crumb">Home / {crumb}</div>
      <div className="page-title">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {actions}
      </div>
    </div>
  );
}
