"use client";

import { useState } from "react";

// 1. MOCK DATA (We will use this until the backend is ready)
const initialTickets = [
  {
    id: "TKT-2026-0001",
    user: "blessedsteve2004@gmail.com",
    subject: "Issue with payment",
    message: "I tried to pay for my order but it failed.",
    status: "Open",
    date: "11/27/2026",
    responses: [],
  },
  {
    id: "TKT-2026-0002",
    user: "janishome@web.de",
    subject: "Account locked",
    message: "I cannot log into my account.",
    status: "In Progress",
    date: "11/28/2026",
    responses: [{ sender: "admin", message: "We are looking into this." }],
  },
];

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState(initialTickets);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [replyText, setReplyText] = useState("");

  // Handle Admin Reply
  const handleReply = () => {
    if (!replyText.trim() || !selectedTicket) return;

    // Update the mock state to simulate a response
    const updatedTickets = tickets.map((t) => {
      if (t.id === selectedTicket.id) {
        return {
          ...t,
          status: "Answered",
          responses: [...t.responses, { sender: "admin", message: replyText }],
        };
      }
      return t;
    });

    setTickets(updatedTickets);
    setSelectedTicket({
      ...selectedTicket,
      status: "Answered",
      responses: [...selectedTicket.responses, { sender: "admin", message: replyText }],
    });
    setReplyText("");
    
      // 1. Simulate sending the email in the background
    console.log(`
      =========================================
      📧 SENDING EMAIL NOTIFICATION
      To: ${selectedTicket.user}
      Subject: Your ticket ${selectedTicket.id} has been answered!
      Body: ${replyText}
      =========================================
    `);

    // 2. Show success message to the Admin
    alert("Reply sent successfully! The user has been notified via email.");
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Support Tickets</h1>

      <div className="flex gap-6">
        {/* TICKET LIST */}
        <div className="w-1/3 bg-white border rounded-lg overflow-hidden">
          <div className="p-4 bg-gray-50 border-b font-semibold">All Tickets</div>
          <ul>
            {tickets.map((ticket) => (
              <li
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                  selectedTicket?.id === ticket.id ? "bg-blue-50" : ""
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-sm">{ticket.id}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      ticket.status === "Open"
                        ? "bg-blue-100 text-blue-700"
                        : ticket.status === "Answered"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {ticket.status}
                  </span>
                </div>
                <div className="text-sm text-gray-600 truncate">{ticket.subject}</div>
                <div className="text-xs text-gray-400 mt-1">{ticket.user}</div>
              </li>
            ))}
          </ul>
        </div>

        {/* TICKET DETAILS & REPLY */}
        <div className="w-2/3 bg-white border rounded-lg p-6">
          {selectedTicket ? (
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold">{selectedTicket.subject}</h2>
                  <p className="text-sm text-gray-500">
                    {selectedTicket.id} · {selectedTicket.user} · {selectedTicket.date}
                  </p>
                </div>
                {/* STATUS DROPDOWN */}
                <select
                  value={selectedTicket.status}
                  onChange={(e) =>
                    setSelectedTicket({ ...selectedTicket, status: e.target.value })
                  }
                  className="border p-2 rounded text-sm"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Answered">Answered</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              {/* ORIGINAL MESSAGE */}
              <div className="bg-gray-50 p-4 rounded mb-6 border">
                <p className="text-sm font-semibold mb-2">Original Message:</p>
                <p className="text-gray-700">{selectedTicket.message}</p>
              </div>

              {/* RESPONSE HISTORY */}
              <div className="space-y-4 mb-6">
                <p className="text-sm font-semibold">Response History:</p>
                {selectedTicket.responses.length === 0 ? (
                  <p className="text-sm text-gray-400">No responses yet.</p>
                ) : (
                  selectedTicket.responses.map((res: any, idx: number) => (
                    <div key={idx} className="bg-blue-50 p-3 rounded border border-blue-100">
                      <span className="text-xs font-bold text-blue-800 uppercase">Admin</span>
                      <p className="text-sm mt-1">{res.message}</p>
                    </div>
                  ))
                )}
              </div>

              {/* REPLY BOX */}
              <div className="border-t pt-4">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your response here..."
                  className="w-full border p-3 rounded mb-3 text-sm"
                  rows={3}
                />
                <button
                  onClick={handleReply}
                  className="bg-black text-white px-4 py-2 rounded text-sm hover:bg-gray-800"
                >
                  Send Reply & Mark as Answered
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400 mt-20">
              Select a ticket from the left to view details and reply.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}