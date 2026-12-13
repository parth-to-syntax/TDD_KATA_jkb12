import {
  AlertCircle,
  CalendarDays,
  Edit3,
  Loader2,
  Plus,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { useToast } from '../context/ToastContext';
import {
  ADMIN_CATEGORIES,
  INDIAN_CITIES,
  formatEventDate,
  formatEventPrice,
  resolveVenueTypeForCategory,
} from '../lib/eventMedia';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  fetchAdminEvents,
  updateEvent,
} from '../lib/eventsApi';
import { cn } from '../lib/utils';

const INITIAL_FORM = {
  name: '',
  event_code: '',
  category: 'Concert',
  description: '',
  venue: '',
  city: 'Ahmedabad',
  date: '',
  startTime: '19:00',
  endTime: '22:00',
  price: '',
  total_seats: '',
  image_url: '',
};

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('manage');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminEvents();
      setEvents(data);
    } catch (err) {
      showToast({
        title: 'Error loading events',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const stats = useMemo(() => {
    const active = events.filter((e) => e.status === 'ACTIVE');
    const totalCapacity = active.reduce((s, e) => s + Number(e.total_seats || 0), 0);
    const availableSeats = active.reduce((s, e) => s + Number(e.available_seats || 0), 0);
    return {
      total: events.length,
      active: active.length,
      totalCapacity,
      availableSeats,
    };
  }, [events]);

  const autoVenueType = resolveVenueTypeForCategory(form.category);

  function handleStartEdit(event) {
    const dt = new Date(event.event_datetime);
    const dateStr = !Number.isNaN(dt.getTime()) ? dt.toISOString().slice(0, 10) : '';
    const timeStr = !Number.isNaN(dt.getTime()) ? dt.toTimeString().slice(0, 5) : '19:00';

    setEditingId(event.event_id);
    setForm({
      name: event.name || '',
      event_code: event.event_code || '',
      category: ADMIN_CATEGORIES.includes(event.category) ? event.category : 'Concert',
      description: event.description || '',
      venue: event.venue || '',
      city: event.city || 'Ahmedabad',
      date: dateStr,
      startTime: timeStr,
      endTime: '22:00',
      price: String(event.price || ''),
      total_seats: String(event.total_seats || ''),
      image_url: event.image_url || '',
    });
    setFormError('');
    setActiveTab('create');
  }

  function handleCancelEdit() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setActiveTab('manage');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.event_code.trim() || !form.venue.trim() || !form.date) {
      setFormError('Please fill in all required event fields.');
      return;
    }

    const startIso = new Date(`${form.date}T${form.startTime || '19:00'}:00`).toISOString();
    const endIso = form.endTime
      ? new Date(`${form.date}T${form.endTime}:00`).toISOString()
      : null;

    const payload = {
      name: form.name.trim(),
      event_code: form.event_code.trim().toUpperCase(),
      category: form.category,
      description: form.description.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      event_datetime: startIso,
      end_datetime: endIso,
      price: Number(form.price),
      total_seats: Number(form.total_seats),
      image_url: form.image_url.trim() || null,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateEvent(editingId, payload);
        showToast({
          title: 'Event Updated',
          description: `"${payload.name}" has been updated.`,
          variant: 'success',
        });
      } else {
        await createEvent(payload);
        showToast({
          title: 'Event Created',
          description: `"${payload.name}" is now live on Discover.`,
          variant: 'success',
        });
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      setActiveTab('manage');
      await loadEvents();
    } catch (err) {
      setFormError(err.message || 'Failed to save event.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(event) {
    if (
      !window.confirm(
        `Delete "${event.name}"? If bookings exist, it will be safely archived instead.`
      )
    ) {
      return;
    }
    try {
      await deleteEvent(event.event_id);
      showToast({
        title: 'Event Removed',
        description: `"${event.name}" has been deleted or archived.`,
        variant: 'info',
      });
      await loadEvents();
    } catch (err) {
      showToast({
        title: 'Delete Failed',
        description: err.message,
        variant: 'error',
      });
    }
  }

  async function handleAddSeats(event) {
    const raw = window.prompt(
      `How many additional seats to add to "${event.name}"?`,
      '10'
    );
    if (!raw) return;
    const additionalSeats = Number(raw);
    if (!Number.isInteger(additionalSeats) || additionalSeats <= 0) {
      showToast({
        title: 'Invalid Seat Count',
        description: 'Please enter a positive whole number.',
        variant: 'error',
      });
      return;
    }

    try {
      await addEventSeats(event.event_id, { additionalSeats });
      showToast({
        title: 'Seats Added',
        description: `Added ${additionalSeats} seats to "${event.name}".`,
        variant: 'success',
      });
      await loadEvents();
    } catch (err) {
      showToast({
        title: 'Failed to Add Seats',
        description: err.message,
        variant: 'error',
      });
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-[#F5F5F5]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 border-b border-[#292929] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex rounded-full border border-[#E5E5E5]/30 bg-[#E5E5E5]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#E5E5E5]">
              Admin Control Center
            </span>
            <h1 className="mt-3 text-3xl font-bold text-[#F5F5F5]">
              KATA Event Management
            </h1>
          </div>

          <div className="flex gap-2">
            <Button
              variant={activeTab === 'manage' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab('manage')}
            >
              <CalendarDays className="h-4 w-4" />
              Manage Events
            </Button>
            <Button
              variant={activeTab === 'create' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
                setFormError('');
                setActiveTab('create');
              }}
            >
              <Plus className="h-4 w-4" />
              Create Event
            </Button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-[#929292]">Total Events</p>
            <p className="mt-2 text-2xl font-bold text-[#F5F5F5]">{stats.total}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-[#929292]">Active Events</p>
            <p className="mt-2 text-2xl font-bold text-[#E5E5E5]">{stats.active}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-[#929292]">Total Capacity</p>
            <p className="mt-2 text-2xl font-bold text-[#F5F5F5]">{stats.totalCapacity}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs uppercase tracking-wider text-[#929292]">Available Seats</p>
            <p className="mt-2 text-2xl font-bold text-[#F5F5F5]">{stats.availableSeats}</p>
          </Card>
        </div>

        {/* Create / Edit Event Form */}
        {activeTab === 'create' && (
          <Card className="mt-8 p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#292929] pb-4">
              <h2 className="text-xl font-bold text-[#F5F5F5]">
                {editingId ? 'Edit Event' : 'Create New Event'}
              </h2>
              {editingId && (
                <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
                  Cancel Edit
                </Button>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F5F5F5]/40 bg-[#F5F5F5]/10 px-4 py-3 text-sm text-[#F5F5F5]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F5F5F5]" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="evt-name">Event Name *</Label>
                <Input
                  id="evt-name"
                  required
                  placeholder="Arijit Singh — Live in Ahmedabad"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="evt-code">Unique Event Code *</Label>
                <Input
                  id="evt-code"
                  required
                  placeholder="KATA-CON-AHM09"
                  value={form.event_code}
                  onChange={(e) => setForm({ ...form, event_code: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="evt-category">Category *</Label>
                <select
                  id="evt-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="flex h-11 w-full rounded-xl border border-[#292929] bg-[#111111] px-3.5 text-sm text-[#F5F5F5] focus-visible:outline-none focus-visible:border-[#F5F5F5]"
                >
                  {ADMIN_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="evt-venue-type">Venue Type (Auto-selected)</Label>
                <Input id="evt-venue-type" value={autoVenueType} readOnly disabled />
              </div>

              <div>
                <Label htmlFor="evt-venue">Venue *</Label>
                <Input
                  id="evt-venue"
                  required
                  placeholder="Narendra Modi Stadium"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="evt-city">Indian City *</Label>
                <select
                  id="evt-city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="flex h-11 w-full rounded-xl border border-[#292929] bg-[#111111] px-3.5 text-sm text-[#F5F5F5] focus-visible:outline-none focus-visible:border-[#F5F5F5]"
                >
                  {INDIAN_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="evt-date">Event Date *</Label>
                <Input
                  id="evt-date"
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  className="[color-scheme:dark]"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="evt-start">Start Time *</Label>
                  <Input
                    id="evt-start"
                    type="time"
                    required
                    className="[color-scheme:dark]"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="evt-end">End Time</Label>
                  <Input
                    id="evt-end"
                    type="time"
                    className="[color-scheme:dark]"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="evt-price">Ticket Price (INR ₹) *</Label>
                <Input
                  id="evt-price"
                  type="number"
                  min="0"
                  required
                  placeholder="1499"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="evt-seats">Total Seat Capacity *</Label>
                <Input
                  id="evt-seats"
                  type="number"
                  min="1"
                  required
                  disabled={Boolean(editingId)}
                  placeholder="60"
                  value={form.total_seats}
                  onChange={(e) => setForm({ ...form, total_seats: e.target.value })}
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="evt-image">Event Image URL (Optional)</Label>
                <Input
                  id="evt-image"
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="evt-desc">Description</Label>
                <textarea
                  id="evt-desc"
                  rows={3}
                  placeholder="Describe the event experience..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-[#292929] bg-[#111111] p-3.5 text-sm text-[#F5F5F5] placeholder:text-[#737373] focus-visible:outline-none focus-visible:border-[#F5F5F5]"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <Button type="submit" disabled={submitting} size="lg">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : editingId ? (
                    'Update Event'
                  ) : (
                    'Create Event'
                  )}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Manage Events Table */}
        {activeTab === 'manage' && (
          <Card className="mt-8 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#292929] bg-[#111111] text-xs uppercase tracking-wider text-[#929292]">
                  <tr>
                    <th className="px-5 py-3.5">Event</th>
                    <th className="px-4 py-3.5">Code</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">City</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Seats</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#25292E]">
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-10 text-center text-[#929292]">
                        Loading events...
                      </td>
                    </tr>
                  ) : events.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-10 text-center text-[#929292]">
                        No events found. Create your first event above.
                      </td>
                    </tr>
                  ) : (
                    events.map((event) => (
                      <tr key={event.event_id} className="hover:bg-[#181818]/50">
                        <td className="px-5 py-4 font-semibold text-[#F5F5F5]">
                          {event.name}
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-[#E5E5E5]">
                          {event.event_code}
                        </td>
                        <td className="px-4 py-4 text-[#929292]">{event.category}</td>
                        <td className="px-4 py-4 text-[#929292]">{event.city || '—'}</td>
                        <td className="px-4 py-4 text-xs text-[#929292]">
                          {formatEventDate(event.event_datetime)}
                        </td>
                        <td className="px-4 py-4 text-[#F5F5F5]">
                          {event.available_seats} / {event.total_seats}
                        </td>
                        <td className="px-4 py-4 font-semibold text-[#E5E5E5]">
                          {formatEventPrice(event.price)}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={cn(
                              'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                              event.status === 'ACTIVE'
                                ? 'bg-[#929292]/15 text-[#929292]'
                                : 'bg-[#292929] text-[#929292]'
                            )}
                          >
                            {event.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAddSeats(event)}
                              title="Add Seats"
                              className="rounded-lg p-1.5 text-[#E5E5E5] hover:bg-[#292929] cursor-pointer"
                            >
                              <PlusCircle className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStartEdit(event)}
                              title="Edit Event"
                              className="rounded-lg p-1.5 text-[#929292] hover:bg-[#292929] hover:text-[#F5F5F5] cursor-pointer"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(event)}
                              title="Delete Event"
                              className="rounded-lg p-1.5 text-[#F5F5F5] hover:bg-[#F5F5F5]/10 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
}
