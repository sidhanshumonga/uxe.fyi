'use client';

import React, { useState } from 'react';
import { DemoFrame } from '@/components/demo-kit';
import { Icon } from '@/components/Icon';

// ── Demo: Form choreography ───────────────────────────────────────────────
const FormDemo = () => {
  const id = React.useId();
  const [v, setV] = useState('');
  const [touched, setTouched] = useState(false);
  const ok = v.includes('@') && v.includes('.') && v.length > 5;
  const showErr = touched && !!v && !ok;

  return (
    <DemoFrame
      title="Form choreography"
      tag="trust"
      tags={['feedback', 'a11y']}
      desc="Don't yell at the user the moment they start typing. Validate on blur, recover on input. Errors should arrive softly and leave the second they're resolved."
      controls={
        <div className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
          {touched ? (ok ? '✓ valid' : v ? 'soft warning' : 'pristine') : 'untouched'}
        </div>
      }
    >
      <label htmlFor={id} style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>email</label>
      <div style={{ position: 'relative', marginTop: 6 }}>
        <input
          id={id}
          type="email"
          aria-invalid={showErr}
          aria-describedby={showErr ? id + '-error' : undefined}
          value={v}
          onChange={(e) => setV(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="you@example.com"
          style={{
            width: '100%',
            padding: '10px 36px 10px 12px',
            background: 'var(--bg-2)',
            border: `1px solid ${showErr ? 'var(--warn)' : ok && touched ? 'var(--accent)' : 'var(--border)'}`,
            borderRadius: 9,
            color: 'var(--ink)',
            font: 'inherit',
            fontSize: 16,
            transition: 'border-color 200ms',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            color: showErr ? 'var(--warn)' : ok && touched ? 'var(--accent)' : 'transparent',
            transition: 'color 200ms',
          }}
        >
          {showErr ? <Icon name="close" size={14} /> : <Icon name="check" size={14} />}
        </div>
      </div>
      <div id={id + '-error'} role="status" className="mono" style={{ fontSize: 12, color: 'var(--warn)', marginTop: showErr ? 6 : 0 }}>
        {showErr && 'Use an email like name@example.com.'}
      </div>
    </DemoFrame>
  );
};

export default FormDemo;
