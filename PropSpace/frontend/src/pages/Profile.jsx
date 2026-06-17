import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { usersApi } from '../api/users.js';
import InputField from '../components/InputField.jsx';
import { isUrl } from '../utils/validators.js';

export default function Profile() {
  const { user, setUser } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatarUrl: user?.avatarUrl || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileMsg, setProfileMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdMsg, setPwdMsg] = useState(null);
  const [savingPwd, setSavingPwd] = useState(false);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    setProfileErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const submitProfile = async (e) => {
    e.preventDefault();
    const errs = {};
    if (profile.avatarUrl && !isUrl(profile.avatarUrl)) errs.avatarUrl = 'Enter a valid URL';
    setProfileErrors(errs);
    if (Object.keys(errs).length) return;

    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const updated = await usersApi.updateProfile(profile);
      setUser(updated);
      setProfileMsg({ type: 'success', text: 'Profile updated' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Failed to update profile' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePwdChange = (e) => {
    const { name, value } = e.target;
    setPwd((prev) => ({ ...prev, [name]: value }));
    setPwdErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pwd.currentPassword) errs.currentPassword = 'Current password is required';
    if (!pwd.newPassword) errs.newPassword = 'New password is required';
    else if (pwd.newPassword.length < 6) errs.newPassword = 'Must be at least 6 characters';
    if (pwd.confirmPassword !== pwd.newPassword) errs.confirmPassword = 'Passwords do not match';
    setPwdErrors(errs);
    if (Object.keys(errs).length) return;

    setSavingPwd(true);
    setPwdMsg(null);
    try {
      await usersApi.changePassword({
        currentPassword: pwd.currentPassword,
        newPassword: pwd.newPassword,
      });
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwdMsg({ type: 'success', text: 'Password updated' });
    } catch (err) {
      setPwdMsg({ type: 'error', text: err.message || 'Failed to update password' });
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="container profile">
      <h1>Account settings</h1>

      <div className="profile__grid">
        <section className="form-card">
          <h2>Profile</h2>
          <div className="profile__identity">
            {profile.avatarUrl ? (
              <img className="avatar" src={profile.avatarUrl} alt="avatar" />
            ) : (
              <div className="avatar avatar--placeholder">
                {(user?.name || user?.username || '?').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <strong>@{user?.username}</strong>
              <p>{user?.email}</p>
            </div>
          </div>

          {profileMsg && (
            <div className={`alert alert--${profileMsg.type}`}>{profileMsg.text}</div>
          )}

          <form onSubmit={submitProfile} noValidate>
            <InputField
              label="Display name"
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              placeholder="Your name"
            />
            <InputField
              label="Phone"
              name="phone"
              value={profile.phone}
              onChange={handleProfileChange}
              placeholder="+1 555 000 0000"
            />
            <InputField
              label="Avatar URL"
              name="avatarUrl"
              value={profile.avatarUrl}
              onChange={handleProfileChange}
              error={profileErrors.avatarUrl}
              placeholder="https://…"
            />
            <button className="btn btn--primary" type="submit" disabled={savingProfile}>
              {savingProfile ? 'Saving…' : 'Save profile'}
            </button>
          </form>
        </section>

        <section className="form-card">
          <h2>Change password</h2>
          {pwdMsg && <div className={`alert alert--${pwdMsg.type}`}>{pwdMsg.text}</div>}
          <form onSubmit={submitPassword} noValidate>
            <InputField
              label="Current password"
              name="currentPassword"
              type="password"
              value={pwd.currentPassword}
              onChange={handlePwdChange}
              error={pwdErrors.currentPassword}
              required
            />
            <InputField
              label="New password"
              name="newPassword"
              type="password"
              value={pwd.newPassword}
              onChange={handlePwdChange}
              error={pwdErrors.newPassword}
              required
            />
            <InputField
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              value={pwd.confirmPassword}
              onChange={handlePwdChange}
              error={pwdErrors.confirmPassword}
              required
            />
            <button className="btn btn--primary" type="submit" disabled={savingPwd}>
              {savingPwd ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
