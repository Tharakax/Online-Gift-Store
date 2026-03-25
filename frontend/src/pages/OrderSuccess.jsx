import React, { useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import * as htmlToImage from 'html-to-image';
import { toast } from 'react-hot-toast';
import { CheckCircle, Download, Home, Package } from 'lucide-react';
import Topbar from '../components/Topbar';
import logo from '../assets/HappyMomentsicon.png';

/**
 * OrderSuccess Component
 * Displays a confirmation page after a successful order placement, 
 * including full order receipt details and the ability to download it as a PDF.
 */
const OrderSuccess = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const receiptRef = useRef();

    const order = location.state?.order;

    useEffect(() => {
        // Redirect to home if accessed directly without order data
        if (!order) {
            navigate('/');
        }
    }, [order, navigate]);

    if (!order) return null;

    const downloadPDF = async () => {
        const input = receiptRef.current;

        // Let the user know we're working on it 
        const loadingToast = toast.loading('Generating PDF...');

        try {
            const imgData = await htmlToImage.toPng(input, {
                quality: 1.0,
                pixelRatio: 2,
                backgroundColor: '#ffffff'
            });

            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            // We need to get the aspect ratio. Since there is no canvas height/width available, we can approximate
            // using the original DOM element's offsetHeight and offsetWidth.
            const pdfHeight = (input.offsetHeight * pdfWidth) / input.offsetWidth;

            pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`receipt-${order._id}.pdf`);

            toast.success('Receipt downloaded successfully!', { id: loadingToast });
        } catch (error) {
            console.error('Error generating PDF:', error);
            toast.error('Failed to download receipt.', { id: loadingToast });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Topbar />

            <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full flex flex-col items-center">

                <div className="text-center mb-10">
                    <div className="bg-emerald-100 text-emerald-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={48} />
                    </div>
                    <h1 className="text-4xl font-bold text-slate-900 mb-3">Order Successful!</h1>
                    <p className="text-slate-500 text-lg">Thank you for your purchase. Your order has been placed.</p>
                </div>

                <div className="w-full flex justify-end gap-4 mb-6">
                    <Link to="/" className="flex items-center gap-2 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-medium transition-colors">
                        <Home size={18} />
                        Back to Home
                    </Link>
                    <button
                        onClick={downloadPDF}
                        className="flex items-center gap-2 px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-rose-500/20"
                    >
                        <Download size={18} />
                        Download Receipt
                    </button>
                </div>

                {/* Receipt Container */}
                <div className="w-full bg-white rounded-3xl p-10 border border-slate-100 shadow-xl overflow-hidden relative">
                    {/* The element to be captured by html2canvas */}
                    <div ref={receiptRef} className="p-8 bg-white border border-slate-100 rounded-xl shadow-sm">
                        <div className="border-b border-slate-200 pb-8 mb-8 flex justify-between items-start">
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <img src={logo} alt="HappyMoments" className="w-8 h-8 rounded-lg object-contain" />
                                    <span className="text-xl font-bold text-slate-900 tracking-tight">HappyMoments</span>
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800 mb-1">Receipt</h2>
                                <p className="text-sm border bg-slate-100 text-slate-500 px-3 py-1 rounded-md mt-2 inline-block font-mono tracking-wider">
                                    ID: {order._id}
                                </p>
                            </div>
                            <div className="text-right mt-2">
                                <p className="text-slate-500 mb-1">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                                <p className="text-slate-500">Time: {new Date(order.createdAt).toLocaleTimeString()}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8 border-b border-slate-200 pb-8 mb-8">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-3">Billed To</h3>
                                <p className="font-medium text-slate-800">{order.shippingAddress.address}</p>
                                <p className="text-slate-600">{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                                <p className="text-slate-600">{order.shippingAddress.country}</p>
                            </div>
                            <div className="text-right">
                                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-3 text-right">Payment Method</h3>
                                <p className="font-medium text-slate-800">{order.paymentMethodType}</p>
                                <p className="text-slate-600 capitalize">Status: {order.status}</p>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <Package size={20} className="text-slate-400" /> Order Summary
                            </h3>
                            <div className="bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-100/50">
                                        <tr>
                                            <th className="py-3 px-4 font-semibold text-slate-600 text-sm">Item</th>
                                            <th className="py-3 px-4 font-semibold text-slate-600 text-sm">Qty</th>
                                            <th className="py-3 px-4 font-semibold text-slate-600 text-sm text-right">Price</th>
                                            <th className="py-3 px-4 font-semibold text-slate-600 text-sm text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {order.orderItems.map((item, index) => (
                                            <tr key={index}>
                                                <td className="py-4 px-4">
                                                    <p className="font-medium text-slate-800">{item.name}</p>
                                                    {item.deliveryDate && (
                                                        <p className="text-xs text-slate-500 mt-0.5">Delivery: {item.deliveryDate}</p>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 text-slate-600 font-medium">{item.quantity}</td>
                                                <td className="py-4 px-4 text-slate-600 text-right">Rs. {item.price.toFixed(2)}</td>
                                                <td className="py-4 px-4 font-medium text-slate-800 text-right">
                                                    Rs. {(item.price * item.quantity).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <div className="w-1/2 space-y-3">
                                <div className="flex justify-between text-slate-600">
                                    <span>Subtotal</span>
                                    <span>Rs. {(order.totalPrice - order.taxPrice - order.shippingPrice + order.discountPrice).toFixed(2)}</span>
                                </div>
                                {order.discountPrice > 0 && (
                                    <div className="flex justify-between text-emerald-500">
                                        <span>Discount</span>
                                        <span>- Rs. {order.discountPrice.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-slate-600">
                                    <span>Shipping</span>
                                    <span>{order.shippingPrice === 0 ? 'Free' : `Rs. ${order.shippingPrice.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span>Tax</span>
                                    <span>Rs. {order.taxPrice.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-xl text-slate-900 border-t border-slate-200 pt-4 mt-4">
                                    <span>Total Paid</span>
                                    <span className="text-rose-500">Rs. {order.totalPrice.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 text-center text-sm text-slate-400">
                            <p>This is a computer-generated receipt and does not require a signature.</p>
                            <p className="mt-1">Online Gift Store &copy; {new Date().getFullYear()}</p>
                        </div>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default OrderSuccess;
