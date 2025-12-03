"use client"; import React, { useState, useEffect, useMemo } from 'react';

// --- Icon Definitions (Lucide-react inspired inline SVGs) ---
const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
        <path d="M22 2L11 13"/><path d="M22 2L15 22L11 13L2 9L22 2Z"/>
    </svg>
);

const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
        <path d="M22 3H2L10 12.4V19L14 21V12.4L22 3Z"/>
    </svg>
);

const AlertTriangleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
);

const CheckCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
);

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
);

const getStatusIcon = (status) => {
    switch (status) {
        case 'Resolved': return <CheckCircleIcon />;
        case 'Pending': return <ClockIcon />;
        case 'In Progress': return <AlertTriangleIcon className='text-yellow-500' />;
        default: return <ClockIcon />;
    }
};

const getPriorityColor = (priority) => {
    switch (priority) {
        case 'High': return 'bg-red-600';
        case 'Medium': return 'bg-yellow-600';
        case 'Low': return 'bg-blue-600';
        default: return 'bg-gray-500';
    }
};

const CATEGORIES = ["Water", "Road", "Electricity", "Waste", "Noise", "General"];
const PRIORITIES = ["High", "Medium", "Low"];
const STATUSES = ["Pending", "In Progress", "Resolved"];

const ANALYZER_DELAY_MS = 1500;

// Mock initial data for demonstration purposes
const initialComplaints = [
    {
        id: 'mock1',
        description: "Massive pothole on Elm Street, caused damage to car tires. Urgent repair needed.",
        userName: "Alice Smith",
        area: "Downtown Sector",
        category: "Road",
        priority: "High",
        isDuplicate: false,
        status: "In Progress",
        timestamp: new Date(Date.now() - 3600000).toLocaleString(), // 1 hour ago
    },
    {
        id: 'mock2',
        description: "The street light near 14B Avenue has been flickering for three days, concerns about safety.",
        userName: "Bob Johnson",
        area: "Residential Zone B",
        category: "Electricity",
        priority: "Medium",
        isDuplicate: false,
        status: "Pending",
        timestamp: new Date(Date.now() - 7200000).toLocaleString(), // 2 hours ago
    }
];

// --- Main Application Component ---
const App = () => {
    const [complaintText, setComplaintText] = useState('');
    const [userName, setUserName] = useState('');
    const [area, setArea] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submissionMessage, setSubmissionMessage] = useState(null);
    const [complaints, setComplaints] = useState(initialComplaints); // Use local state
    const [view, setView] = useState('form');

    // Dummy user ID and readiness for local simulation
    const userId = "sourabh01"; 
    const isAuthReady = true; // Always ready

    // Dashboard State
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterPriority, setFilterPriority] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');

    // --- AI Simulation Logic (Placeholder) ---
    const simulateAIAnalysis = (text) => {
        // Simple keyword-based classification for simulation
        const lowerText = text.toLowerCase();
        
        let category = 'General';
        if (lowerText.includes('leak') || lowerText.includes('faucet') || lowerText.includes('pipe') || lowerText.includes('water')) {
            category = 'Water';
        } else if (lowerText.includes('pothole') || lowerText.includes('crack') || lowerText.includes('street') || lowerText.includes('road')) {
            category = 'Road';
        } else if (lowerText.includes('power') || lowerText.includes('outage') || lowerText.includes('wire') || lowerText.includes('electricity')) {
            category = 'Electricity';
        } else if (lowerText.includes('bin') || lowerText.includes('trash') || lowerText.includes('dump') || lowerText.includes('waste')) {
            category = 'Waste';
        } else if (lowerText.includes('loud') || lowerText.includes('music') || lowerText.includes('construction') || lowerText.includes('noise')) {
            category = 'Noise';
        }

        let priority = 'Low';
        if (lowerText.includes('emergency') || lowerText.includes('danger') || lowerText.includes('immediately') || lowerText.includes('critical')) {
            priority = 'High';
        } else if (lowerText.includes('urgent') || lowerText.includes('soon')) {
            priority = 'Medium';
        }

        const isDuplicate = complaints.some(c => c.description.toLowerCase().includes(lowerText.slice(0, 50)) && c.status !== 'Resolved');

        return { category, priority, isDuplicate };
    };

    // --- Complaint Submission Handler (Local State) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Detailed check for required fields
        const isDataMissing = !complaintText.trim() || !userName.trim() || !area.trim();

        if (isDataMissing) {
            console.error("Submission blocked: Missing form data.");
            setSubmissionMessage({ type: 'error', text: 'Please fill in all required fields.' });
            setTimeout(() => setSubmissionMessage(null), 5000);
            return;
        }

        setIsSubmitting(true);
        setSubmissionMessage({ type: 'processing', text: 'Analyzing complaint...' });

        // Step 1: Simulate AI Analysis delay
        await new Promise(resolve => setTimeout(resolve, ANALYZER_DELAY_MS));
        const analysis = simulateAIAnalysis(complaintText.trim());

        setSubmissionMessage({ type: 'processing', text: 'Prediction complete. Checking for duplicates...' });
        await new Promise(resolve => setTimeout(resolve, ANALYZER_DELAY_MS));

        try {
            // Step 2: Add to local state (Simulate Database write)
            const newComplaint = {
                id: crypto.randomUUID(), // Mock unique ID
                description: complaintText.trim(),
                userName: userName.trim(),
                area: area.trim(),
                category: analysis.category,
                priority: analysis.priority,
                isDuplicate: analysis.isDuplicate,
                status: 'Pending',
                timestamp: new Date().toLocaleString(), // Mock timestamp
                userId: userId,
            };

            // Add the new complaint to the start of the array
            setComplaints(prevComplaints => [newComplaint, ...prevComplaints]);

            // Updated success message 
            const successText = `Success! Your complaint has been analyzed and submitted. Category: ${analysis.category}, Priority: ${analysis.priority}. Duplicate status: ${analysis.isDuplicate ? 'YES' : 'No'}`;
            setSubmissionMessage({ type: 'success', text: successText });
            
            // Clear all fields
            setComplaintText('');
            setUserName(''); 
            setArea(''); 

            // Automatically switch to dashboard view to show the new complaint
            setView('dashboard');

        } catch (error) {
            console.error("Error submitting document: ", error);
            setSubmissionMessage({ type: 'error', text: 'Simulation error submitting complaint.' });
        } finally {
            setIsSubmitting(false);
            setTimeout(() => setSubmissionMessage(null), 8000);
        }
    };

    // --- Admin Dashboard Functionality (Local State) ---
    const handleUpdateStatus = (id, newStatus) => {
        setComplaints(prevComplaints =>
            prevComplaints.map(c => 
                c.id === id ? { ...c, status: newStatus } : c
            ).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) // Re-sort after update
        );
    };

    const filteredComplaints = useMemo(() => {
        return complaints.filter(c => {
            const matchesCategory = filterCategory === 'All' || c.category === filterCategory;
            const matchesPriority = filterPriority === 'All' || c.priority === filterPriority;
            const matchesStatus = filterStatus === 'All' || c.status === filterStatus;
            return matchesCategory && matchesPriority && matchesStatus;
        });
    }, [complaints, filterCategory, filterPriority, filterStatus]);

    // --- UI Components ---

    const ComplaintForm = () => {
        // Only check for submission status and form data validity
        const isFormInvalidOrLoading = isSubmitting || !complaintText.trim() || !userName.trim() || !area.trim();
        
        return (
            <div className="p-6 md:p-10 lg:p-12 bg-gray-900 rounded-xl shadow-2xl transition-all duration-500 w-full max-w-2xl">
                <h2 className="text-3xl font-extrabold text-white mb-6 border-b border-gray-700 pb-2">
                    Citizen Complaint Portal
                </h2>
                <p className="text-gray-400 mb-8">
                    Tell us about the issue. Our AI Analyzer will instantly categorize, prioritize, and check for duplicates.
                </p>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Input Fields for Name and Area */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 transition duration-300"
                            placeholder="Your Name (e.g., Jane Doe)"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            required
                            disabled={isSubmitting}
                        />
                        <input
                            type="text"
                            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 transition duration-300"
                            placeholder="Area/Locality (e.g., Central Park District)"
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            required
                            disabled={isSubmitting}
                        />
                    </div>

                    <textarea
                        className="w-full p-4 h-40 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-blue-500 focus:border-blue-500 transition duration-300 resize-none"
                        placeholder="E.g., There is a massive water pipe burst near the main square, flooding the intersection. Needs immediate attention."
                        value={complaintText}
                        onChange={(e) => setComplaintText(e.target.value)}
                        required
                        disabled={isSubmitting}
                    ></textarea>

                    <button
                        type="submit"
                        disabled={isFormInvalidOrLoading}
                        className={`w-full py-3 px-6 rounded-lg font-semibold text-lg flex items-center justify-center transition-all duration-300 
                            ${isFormInvalidOrLoading
                                ? 'bg-gray-600 cursor-not-allowed'
                                : 'bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl'
                            }`}
                    >
                        {isSubmitting ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                Processing...
                            </>
                        ) : (
                            <>
                                <SendIcon />
                                Submit Complaint
                            </>
                        )}
                    </button>
                </form>
                
                {submissionMessage && (
                    <div className={`mt-6 p-4 rounded-lg text-white font-medium transition-opacity duration-500 opacity-100 
                        ${submissionMessage.type === 'success' ? 'bg-green-700' : 
                          submissionMessage.type === 'error' ? 'bg-red-700' : 'bg-yellow-700'}`}>
                        {submissionMessage.text}
                    </div>
                )}
                
                <p className="mt-8 text-center text-sm text-gray-500">
                    User ID: <span className="text-blue-400 font-mono text-xs">{userId} </span>
                </p>
            </div>
        );
    };

    const AdminDashboard = () => (
        <div className="p-4 md:p-8 bg-gray-900 rounded-xl shadow-2xl transition-all duration-500 w-full min-h-screen">
            <h2 className="text-3xl font-extrabold text-white mb-6 border-b border-gray-700 pb-2">
                Administrator Dashboard
            </h2>

            <div className="flex flex-wrap gap-4 mb-8 bg-gray-800 p-4 rounded-lg shadow-inner">
                <FilterIcon />
                <DashboardFilter title="Category" options={['All', ...CATEGORIES]} value={filterCategory} onChange={setFilterCategory} />
                <DashboardFilter title="Priority" options={['All', ...PRIORITIES]} value={filterPriority} onChange={setFilterPriority} />
                <DashboardFilter title="Status" options={['All', ...STATUSES]} value={filterStatus} onChange={setFilterStatus} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <StatCard title="Total Complaints" value={complaints.length} color="bg-blue-600" />
                <StatCard title="High Priority" value={complaints.filter(c => c.priority === 'High').length} color="bg-red-600" />
                <StatCard title="Pending Resolution" value={complaints.filter(c => c.status === 'Pending').length} color="bg-yellow-600" />
            </div>

            <div className="space-y-4">
                {filteredComplaints.length === 0 ? (
                    <p className="text-gray-400 text-center py-10">No complaints matching current filters.</p>
                ) : (
                    filteredComplaints.map(complaint => (
                        <ComplaintCard 
                            key={complaint.id} 
                            complaint={complaint} 
                            onUpdateStatus={handleUpdateStatus} 
                        />
                    ))
                )}
            </div>
            <p className="mt-8 text-center text-sm text-gray-500">
                User ID: <span className="text-blue-400 font-mono text-xs">{userId} (Admin)</span>
            </p>
        </div>
    );

    // --- Helper Components for Dashboard ---

    const StatCard = ({ title, value, color }) => (
        <div className={`${color} p-5 rounded-xl text-white shadow-lg transition duration-300 hover:scale-[1.02] transform`}>
            <p className="text-sm opacity-80">{title}</p>
            <p className="text-4xl font-bold mt-1">{value}</p>
        </div>
    );

    const DashboardFilter = ({ title, options, value, onChange }) => (
        <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-300 mb-1">{title}</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="p-2 rounded-lg bg-gray-700 text-white border-none focus:ring-blue-500 focus:border-blue-500 transition duration-200"
            >
                {options.map(option => (
                    <option key={option} value={option}>{option}</option>
                ))}
            </select>
        </div>
    );
    
    const ComplaintCard = ({ complaint, onUpdateStatus }) => (
        <div className="bg-gray-800 p-5 rounded-xl shadow-md border-l-4 border-gray-700 flex flex-col md:flex-row justify-between items-start md:items-center transition duration-300 hover:bg-gray-700/80">
            <div className="flex-1 min-w-0 mb-4 md:mb-0">
                {/* DISPLAY NEW DATA FIELDS */}
                <p className="text-sm text-gray-400 font-mono mb-1">
                    <span className="font-semibold text-gray-300">Submitted by:</span> {complaint.userName || 'N/A'} | <span className="font-semibold text-gray-300">Area:</span> {complaint.area || 'N/A'}
                </p>
                {/* END DISPLAY NEW DATA FIELDS */}
                <p className="text-white font-semibold truncate mb-2">{complaint.description}</p>
                
                <div className="flex flex-wrap gap-2 text-xs font-medium">
                    <span className="px-3 py-1 rounded-full bg-indigo-700 text-white">
                        {complaint.category}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-white ${getPriorityColor(complaint.priority)}`}>
                        {complaint.priority} Priority
                    </span>
                    <span className={`px-3 py-1 rounded-full text-white ${complaint.isDuplicate ? 'bg-orange-700' : 'bg-green-700'}`}>
                        Duplicate: {complaint.isDuplicate ? 'Yes' : 'No'}
                    </span>
                </div>
                <p className='text-xs text-gray-500 mt-2'>
                    Submitted: {complaint.timestamp}
                </p>
            </div>

            <div className="flex flex-col items-end space-y-2 md:space-y-0 md:ml-6 md:w-56">
                <div className="flex items-center text-sm font-medium text-gray-300 mb-2">
                    {getStatusIcon(complaint.status)}
                    <span className="ml-2">{complaint.status}</span>
                </div>
                
                <select
                    value={complaint.status}
                    onChange={(e) => onUpdateStatus(complaint.id, e.target.value)}
                    className="p-2 rounded-lg bg-blue-600 text-white border-none focus:ring-blue-500 focus:border-blue-500 transition duration-200 text-sm w-full"
                >
                    {STATUSES.map(s => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
            </div>
        </div>
    );


    // --- Main Layout ---

    return (
        <div className="min-h-screen bg-gray-800 font-sans text-white transition-colors duration-500">
            {/* Header / Navigation */}
            <header className="sticky top-0 z-10 bg-gray-900 border-b border-gray-700 shadow-xl">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-xl md:text-2xl font-bold text-blue-400">
                        Smart City Analyzer
                    </h1>
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setView('form')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition duration-300 
                                ${view === 'form' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-300 hover:text-blue-400'}`}
                        >
                            Citizen Form
                        </button>
                        <button
                            onClick={() => setView('dashboard')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition duration-300 
                                ${view === 'dashboard' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-300 hover:text-blue-400'}`}
                        >
                            Admin Dashboard
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content Area: Conditional rendering based on view state */}
            <main className="container mx-auto px-4 py-10 flex justify-center items-start">
                {view === 'form' ? <ComplaintForm /> : <AdminDashboard />}
            </main>
        </div>
    );
};

export default App;