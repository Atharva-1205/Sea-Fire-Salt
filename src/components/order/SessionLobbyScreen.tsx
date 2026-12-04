import { type FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  LogIn,
  QrCode,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  createQrSessionRequest,
  joinQrSessionRequest,
  lookupQrTableStatus,
  QrApiError,
} from '../../lib/orderApi';
import type { QrSessionEntryResponse, QrTableLookupResponse } from '../../types/order';

type LobbyMode = 'CREATE' | 'JOIN';

interface SessionLobbyScreenProps {
  closedNotice: boolean;
  onDismissClosedNotice: () => void;
  onEnteredSession: (res: QrSessionEntryResponse) => void;
}

export function SessionLobbyScreen({
  closedNotice,
  onDismissClosedNotice,
  onEnteredSession,
}: SessionLobbyScreenProps) {
  const [mode, setMode] = useState<LobbyMode>('CREATE');

  // Create session fields
  const [createTableNumber, setCreateTableNumber] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [creatorName, setCreatorName] = useState('');
  const [creatorEmail, setCreatorEmail] = useState('');
  const [creatorPhone, setCreatorPhone] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [existingSessionPrompt, setExistingSessionPrompt] = useState<{
    tableNumber: string;
    sessionCode: string;
    status: string;
    canJoin: boolean;
  } | null>(null);

  // Join session fields
  const [joinTableNumber, setJoinTableNumber] = useState('');
  const [joinDisplayName, setJoinDisplayName] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [missingSessionPrompt, setMissingSessionPrompt] = useState<string | null>(null);

  // Quick table lookup hint
  const [lookupInfo, setLookupInfo] = useState<QrTableLookupResponse | null>(null);

  const handleLookupTable = async (rawTable: string) => {
    const clean = rawTable.trim();
    if (!clean) {
      setLookupInfo(null);
      return;
    }
    try {
      const info = await lookupQrTableStatus(clean);
      setLookupInfo(info);
    } catch {
      setLookupInfo(null);
    }
  };

  const handleCreateSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCreateError('');
    setExistingSessionPrompt(null);
    setCreating(true);

    try {
      const res = await createQrSessionRequest({
        tableNumber: createTableNumber.trim(),
        guestCount: Number(guestCount) || 1,
        customer: {
          name: creatorName.trim(),
          email: creatorEmail.trim(),
          phone: creatorPhone.trim(),
        },
      });
      onEnteredSession(res);
    } catch (err) {
      if (err instanceof QrApiError && err.code === 'ACTIVE_SESSION_EXISTS') {
        const d = (err.details || {}) as {
          tableNumber?: string;
          sessionCode?: string;
          status?: string;
          canJoin?: boolean;
        };
        setExistingSessionPrompt({
          tableNumber: d.tableNumber || createTableNumber.trim().toUpperCase(),
          sessionCode: d.sessionCode || 'Active Session',
          status: d.status || 'OPEN',
          canJoin: Boolean(d.canJoin ?? true),
        });
        setCreateError(err.message);
      } else {
        setCreateError(
          err instanceof QrApiError
            ? err.message
            : 'Unable to create table session right now. Please check your details.'
        );
      }
    } finally {
      setCreating(false);
    }
  };

  const handleJoinSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setJoinError('');
    setMissingSessionPrompt(null);
    setJoining(true);

    try {
      const res = await joinQrSessionRequest({
        tableNumber: joinTableNumber.trim(),
        ...(joinDisplayName.trim() ? { displayName: joinDisplayName.trim() } : {}),
      });
      onEnteredSession(res);
    } catch (err) {
      if (err instanceof QrApiError && err.code === 'NO_ACTIVE_SESSION') {
        setMissingSessionPrompt(joinTableNumber.trim().toUpperCase());
        setJoinError(err.message);
      } else {
        setJoinError(
          err instanceof QrApiError
            ? err.message
            : 'Unable to join table session. Please check your table number.'
        );
      }
    } finally {
      setJoining(false);
    }
  };

  const switchToJoinWithTable = (tbl: string) => {
    setJoinTableNumber(tbl);
    setJoinError('');
    setMissingSessionPrompt(null);
    setMode('JOIN');
  };

  return (
    <div className="ord-lobby-wrap">
      <header className="ord-qr-bar">
        <div className="ord-shell ord-qr-bar__inner">
          <div className="ord-qr-bar__left">
            <span className="ord-qr-bar__brand">SEA.FIRE.SALT.</span>
            <span className="ord-qr-bar__table">Table Dining Lobby</span>
          </div>
          <span className="ord-lobby-pill">
            <QrCode size={13} aria-hidden="true" />
            <span>Shared Table Ordering</span>
          </span>
        </div>
      </header>

      <div className="ord-shell ord-main">
        {closedNotice && (
          <div className="ord-banner-success">
            <span>
              Your previous dining session has been completed and closed by our staff. Thank you for dining with us!
            </span>
            <button type="button" onClick={onDismissClosedNotice} aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        <section className="ord-checkin-card ord-lobby-card" aria-label="Table Session Lobby">
          <div className="ord-checkin-card__head">
            <span className="ord-checkin-card__icon">
              <Users size={20} />
            </span>
            <div>
              <h1 className="ord-checkin-card__title">
                {mode === 'CREATE' ? 'Create Table Session' : 'Join Table Session'}
              </h1>
              <p className="ord-checkin-card__sub">
                {mode === 'CREATE'
                  ? 'First at the table? Open a shared session so everyone seated here can order into one live cart.'
                  : 'Joining friends already seated? Enter your table number to connect directly to their live shared cart.'}
              </p>
            </div>
          </div>

          <div className="ord-lobby-tabs" role="tablist" aria-label="Session entry mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'CREATE'}
              className={`ord-lobby-tab ${mode === 'CREATE' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('CREATE');
                setJoinError('');
                setMissingSessionPrompt(null);
              }}
            >
              <UserPlus size={15} />
              <span>Create Session</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'JOIN'}
              className={`ord-lobby-tab ${mode === 'JOIN' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('JOIN');
                setCreateError('');
                setExistingSessionPrompt(null);
                if (!joinTableNumber && createTableNumber) {
                  setJoinTableNumber(createTableNumber);
                }
              }}
            >
              <LogIn size={15} />
              <span>Join Existing Session</span>
            </button>
          </div>

          {mode === 'CREATE' ? (
            <form className="ord-checkin-form" onSubmit={handleCreateSubmit}>
              {createError && (
                <div className="ord-alert-error" role="alert">
                  <div className="ord-alert-row">
                    <AlertCircle size={16} />
                    <span>{createError}</span>
                  </div>
                  {existingSessionPrompt && existingSessionPrompt.canJoin && (
                    <button
                      type="button"
                      className="ord-btn ord-btn--outline ord-btn--sm"
                      onClick={() => switchToJoinWithTable(existingSessionPrompt.tableNumber)}
                    >
                      <LogIn size={14} />
                      <span>Join Session ({existingSessionPrompt.tableNumber})</span>
                    </button>
                  )}
                </div>
              )}

              <div className="ord-lobby-row2">
                <div className="ord-field">
                  <label htmlFor="sfs-lobby-table">
                    Table Number <span>*</span>
                  </label>
                  <input
                    id="sfs-lobby-table"
                    className="ord-input"
                    required
                    value={createTableNumber}
                    onChange={(e) => {
                      setCreateTableNumber(e.target.value);
                      setExistingSessionPrompt(null);
                    }}
                    onBlur={() => void handleLookupTable(createTableNumber)}
                    placeholder="e.g. T1"
                    autoComplete="off"
                  />
                </div>

                <div className="ord-field">
                  <label htmlFor="sfs-lobby-guests">
                    Number of Guests <span>*</span>
                  </label>
                  <input
                    id="sfs-lobby-guests"
                    type="number"
                    min={1}
                    max={60}
                    className="ord-input"
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
                  />
                </div>
              </div>

              {lookupInfo && lookupInfo.table.tableNumber.toLowerCase() === createTableNumber.trim().toLowerCase() && (
                <div className={`ord-table-hint ${lookupInfo.hasActiveSession ? 'is-occupied' : 'is-ready'}`}>
                  <span>
                    {lookupInfo.hasActiveSession
                      ? `${lookupInfo.table.tableNumber} (${lookupInfo.table.label}) already has active session ${lookupInfo.sessionCode || ''}.`
                      : `${lookupInfo.table.tableNumber} · ${lookupInfo.table.label} (${lookupInfo.table.floorName}, ${lookupInfo.table.capacity} seats) is ready.`}
                  </span>
                  {lookupInfo.hasActiveSession && lookupInfo.canJoin && (
                    <button
                      type="button"
                      className="ord-link-inline"
                      onClick={() => switchToJoinWithTable(lookupInfo.table.tableNumber)}
                    >
                      Join Session →
                    </button>
                  )}
                </div>
              )}

              <div className="ord-field">
                <label htmlFor="sfs-creator-name">
                  Your Full Name <span>*</span>
                </label>
                <input
                  id="sfs-creator-name"
                  className="ord-input"
                  required
                  minLength={2}
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                />
              </div>

              <div className="ord-field">
                <label htmlFor="sfs-creator-email">
                  Email Address <span>*</span>
                </label>
                <input
                  id="sfs-creator-email"
                  type="email"
                  className="ord-input"
                  required
                  value={creatorEmail}
                  onChange={(e) => setCreatorEmail(e.target.value)}
                  placeholder="e.g. aarav@example.com"
                />
              </div>

              <div className="ord-field">
                <label htmlFor="sfs-creator-phone">
                  Phone Number <span>*</span>
                </label>
                <input
                  id="sfs-creator-phone"
                  type="tel"
                  className="ord-input"
                  required
                  value={creatorPhone}
                  onChange={(e) => setCreatorPhone(e.target.value)}
                  placeholder="e.g. +91 98200 12345"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="ord-btn ord-btn--primary ord-btn--full"
              >
                <Sparkles size={16} />
                <span>{creating ? 'Opening Table Session...' : 'Create Table Session'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
          ) : (
            <form className="ord-checkin-form" onSubmit={handleJoinSubmit}>
              {joinError && (
                <div className="ord-alert-error" role="alert">
                  <div className="ord-alert-row">
                    <AlertCircle size={16} />
                    <span>{joinError}</span>
                  </div>
                  {missingSessionPrompt && (
                    <div className="ord-alert-actions">
                      <span className="ord-alert-hint">
                        Please contact a staff member or wait for the table creator to start the session.
                      </span>
                      <button
                        type="button"
                        className="ord-btn ord-btn--outline ord-btn--sm"
                        onClick={() => {
                          setCreateTableNumber(missingSessionPrompt);
                          setMode('CREATE');
                          setJoinError('');
                        }}
                      >
                        Create Session Instead
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="ord-field">
                <label htmlFor="sfs-join-table">
                  Table Number <span>*</span>
                </label>
                <input
                  id="sfs-join-table"
                  className="ord-input"
                  required
                  value={joinTableNumber}
                  onChange={(e) => {
                    setJoinTableNumber(e.target.value);
                    setMissingSessionPrompt(null);
                  }}
                  placeholder="Enter your table number (e.g. T1)"
                  autoComplete="off"
                />
              </div>

              <div className="ord-field">
                <label htmlFor="sfs-join-name">Your Name or Seat Label (Optional)</label>
                <input
                  id="sfs-join-name"
                  className="ord-input"
                  maxLength={80}
                  value={joinDisplayName}
                  onChange={(e) => setJoinDisplayName(e.target.value)}
                  placeholder="e.g. Riya (so friends see who added each dish)"
                />
              </div>

              <button
                type="submit"
                disabled={joining}
                className="ord-btn ord-btn--primary ord-btn--full"
              >
                <LogIn size={16} />
                <span>{joining ? 'Joining Table Session...' : 'Join Table Session'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

