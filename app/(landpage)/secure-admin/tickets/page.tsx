'use client';

import { useState } from 'react';

interface TicketResponse {
  sender: string;
  message: string;
}

interface SupportTicket {
  id: string;
  user: string;
  subject: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Answered' | 'Closed';
  date: string;
  responses: TicketResponse[];
}

// 1. MOCK DATA (We will use this until the backend is ready)
const initialTickets: SupportTicket[] = [
  {
    id: 'TKT-2026-0001',
    user: 'blessedsteve2004@gmail.com',
    subject: 'Issue with payment',
    message: 'I tried to pay for my order but it failed.',
    status: 'Open',
    date: '11/27/2026',
    responses: [],
  },
  {
    id: 'TKT-2026-0002',
    user: 'janishome@web.de',
    subject: 'Account locked',
    message: 'I cannot log into my account.',
    status: 'In Progress',
    date: '11/28/2026',
    responses: [{ sender: 'admin', message: 'We are looking into this.' }],
  },
];

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(
    null
  );
  const [replyText, setReplyText] = useState('');

  // Handle status change and keep list in sync
  const handleStatusChange = (nextStatus: SupportTicket['status']) => {
    if (!selectedTicket) return;
    const updated = { ...selectedTicket, status: nextStatus };
    setSelectedTicket(updated);
    setTickets((prev) =>
      prev.map((t) => (t.id === selectedTicket.id ? updated : t))
    );
  };

  // Handle Admin Reply
  const handleReply = () => {
    if (!replyText.trim() || !selectedTicket) return;

    const newResponse: TicketResponse = {
      sender: 'admin',
      message: replyText.trim(),
    };

    const updatedTicket: SupportTicket = {
      ...selectedTicket,
      status: 'Answered',
      responses: [...selectedTicket.responses, newResponse],
    };

    setTickets((prev) =>
      prev.map((t) => (t.id === selectedTicket.id ? updatedTicket : t))
    );
    setSelectedTicket(updatedTicket);
    setReplyText('');

    // Simulate sending the email in the background until backend ticketing is wired
    console.log(`
      =========================================
      SENDING EMAIL NOTIFICATION
      To: ${selectedTicket.user}
      Subject: Your ticket ${selectedTicket.id} has been answered!
      Body: ${newResponse.message}
      =========================================
    `);

    alert('Reply sent successfully! The user has been notified via email.');
  };

  return (
    <div className='p-6 max-w-6xl mx-auto'>
      <h1 className='text-2xl font-bold mb-6'>Support Tickets</h1>

      <div className='flex flex-col lg:flex-row gap-6'>
        {/* TICKET LIST */}
        <div className='w-full lg:w-1/3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden'>
          <div className='p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 font-semibold'>
            All Tickets
          </div>
          <ul>
            {tickets.map((ticket) => (
              <li
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                className={`p-4 border-b border-gray-200 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/60 ${
                  selectedTicket?.id === ticket.id
                    ? 'bg-blue-50 dark:bg-blue-950/30'
                    : ''
                }`}
              >
                <div className='flex justify-between items-center mb-1'>
                  <span className='font-semibold text-sm'>{ticket.id}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      ticket.status === 'Open'
                        ? 'bg-blue-100 text-blue-700'
                        : ticket.status === 'Answered'
                        ? 'bg-green-100 text-green-700'
                        : ticket.status === 'Closed'
                        ? 'bg-gray-200 text-gray-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {ticket.status}
                  </span>
                </div>
                <div className='text-sm text-gray-600 dark:text-gray-300 truncate'>
                  {ticket.subject}
                </div>
                <div className='text-xs text-gray-400 mt-1'>{ticket.user}</div>
              </li>
            ))}
          </ul>
        </div>

        {/* TICKET DETAILS & REPLY */}
        <div className='w-full lg:w-2/3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6'>
          {selectedTicket ? (
            <div>
              <div className='flex justify-between items-start gap-4 mb-4'>
                <div>
                  <h2 className='text-xl font-bold'>{selectedTicket.subject}</h2>
                  <p className='text-sm text-gray-500'>
                    {selectedTicket.id} · {selectedTicket.user} ·{' '}
                    {selectedTicket.date}
                  </p>
                </div>
                {/* STATUS DROPDOWN */}
                <select
                  aria-label='Ticket status'
                  value={selectedTicket.status}
                  onChange={(e) =>
                    handleStatusChange(
                      e.target.value as SupportTicket['status']
                    )
                  }
                  className='border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 rounded text-sm'
                >
                  <option value='Open'>Open</option>
                  <option value='In Progress'>In Progress</option>
                  <option value='Answered'>Answered</option>
                  <option value='Closed'>Closed</option>
                </select>
              </div>

              {/* ORIGINAL MESSAGE */}
              <div className='bg-gray-50 dark:bg-gray-800/60 p-4 rounded mb-6 border border-gray-200 dark:border-gray-700'>
                <p className='text-sm font-semibold mb-2'>Original Message:</p>
                <p className='text-gray-700 dark:text-gray-200'>
                  {selectedTicket.message}
                </p>
              </div>

              {/* RESPONSE HISTORY */}
              <div className='space-y-4 mb-6'>
                <p className='text-sm font-semibold'>Response History:</p>
                {selectedTicket.responses.length === 0 ? (
                  <p className='text-sm text-gray-400'>No responses yet.</p>
                ) : (
                  selectedTicket.responses.map((res, idx) => (
                    <div
                      key={idx}
                      className='bg-blue-50 dark:bg-blue-950/30 p-3 rounded border border-blue-100 dark:border-blue-900'
                    >
                      <span className='text-xs font-bold text-blue-800 dark:text-blue-300 uppercase'>
                        {res.sender}
                      </span>
                      <p className='text-sm mt-1'>{res.message}</p>
                    </div>
                  ))
                )}
              </div>

              {/* REPLY BOX */}
              <div className='border-t border-gray-200 dark:border-gray-800 pt-4'>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder='Type your response here...'
                  className='w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 rounded mb-3 text-sm'
                  rows={3}
                />
                <button
                  type='button'
                  onClick={handleReply}
                  className='bg-black dark:bg-[#fbbe15] text-white dark:text-[#1a1a1a] font-semibold px-4 py-2 rounded text-sm hover:opacity-90 cursor-pointer'
                >
                  Send Reply &amp; Mark as Answered
                </button>
              </div>
            </div>
          ) : (
            <div className='text-center text-gray-400 py-20'>
              Select a ticket from the left to view details and reply.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
