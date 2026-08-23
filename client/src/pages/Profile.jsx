import React from 'react';
import { useAuth } from '../context/AuthContext';
import { BiUser } from 'react-icons/bi';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="container animate-slide-up" style={{ padding: '40px 20px' }}>
      <div className="glass-panel" style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'hsl(var(--primary) / 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid hsl(var(--primary) / 0.3)'
          }}>
            <BiUser style={{ fontSize: '32px', color: 'hsl(var(--primary))' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '24px', marginBottom: '4px' }}>{user?.name}</h1>
            <p style={{ color: 'hsl(var(--muted))', fontSize: '14px' }}>Member Tier: {user?.role}</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid hsl(var(--border))' }}>
            <span style={{ color: 'hsl(var(--muted))', fontSize: '13px', display: 'block', marginBottom: '4px' }}>Email Address</span>
            <span style={{ fontWeight: '500' }}>{user?.email}</span>
          </div>

          <div style={{ padding: '16px', borderBottom: '1px solid hsl(var(--border))' }}>
            <span style={{ color: 'hsl(var(--muted))', fontSize: '13px', display: 'block', marginBottom: '4px' }}>Language Preference</span>
            <span style={{ fontWeight: '500' }}>{user?.languagePreference === 'en' ? 'English' : user?.languagePreference}</span>
          </div>

          <div style={{ padding: '16px' }}>
            <span style={{ color: 'hsl(var(--muted))', fontSize: '13px', display: 'block', marginBottom: '4px' }}>Account Created</span>
            <span style={{ fontWeight: '500' }}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
