import { useState, useEffect } from 'react';

export default function EventForm({ initialData, onSubmit, loading }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        event_date: '',
        location: '',
        max_capacity: 50,
        whatsapp_group_url: '',
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || '',
                description: initialData.description || '',
                event_date: initialData.event_date
                    ? new Date(initialData.event_date).toISOString().slice(0, 16)
                    : '',
                location: initialData.location || '',
                max_capacity: initialData.max_capacity || 50,
                whatsapp_group_url: initialData.whatsapp_group_url || '',
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            ...formData,
            event_date: new Date(formData.event_date).toISOString(),
            max_capacity: parseInt(formData.max_capacity, 10),
        });
    };

    return (
        <form className="event-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label htmlFor="title" className="form-label">Event Title</label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    className="form-input"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Introduction to React Hooks"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="description" className="form-label">Description</label>
                <textarea
                    id="description"
                    name="description"
                    className="form-input form-textarea"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your workshop event..."
                    rows={4}
                    required
                />
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="event_date" className="form-label">Date & Time</label>
                    <input
                        type="datetime-local"
                        id="event_date"
                        name="event_date"
                        className="form-input"
                        value={formData.event_date}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="location" className="form-label">Location</label>
                    <input
                        type="text"
                        id="location"
                        name="location"
                        className="form-input"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="e.g. Room 301, Building A"
                        required
                    />
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="max_capacity" className="form-label">Max Capacity</label>
                <input
                    type="number"
                    id="max_capacity"
                    name="max_capacity"
                    className="form-input"
                    value={formData.max_capacity}
                    onChange={handleChange}
                    min="1"
                    required
                />
            </div>

            <div className="form-group">
                <label htmlFor="whatsapp_group_url" className="form-label">WhatsApp Group Link</label>
                <input
                    type="url"
                    id="whatsapp_group_url"
                    name="whatsapp_group_url"
                    className="form-input"
                    value={formData.whatsapp_group_url || ''}
                    onChange={handleChange}
                    placeholder="https://chat.whatsapp.com/xxxxx"
                />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Saving...' : initialData ? 'Update Event' : 'Create Event'}
            </button>
        </form>
    );
}
