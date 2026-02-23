import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generatePDFInvoice = (order) => {
    const doc = new jsPDF();

    // Branding Colors (Based on ShopEase Theme)
    const BRAND_DARK = [17, 24, 39];   // gray-900
    const BRAND_GRAY = [75, 85, 99];   // gray-600
    const ACCENT_LAVENDER = [216, 210, 254]; // #D8D2FE (Logo Gradient Start)
    const WHITE = [255, 255, 255];

    // =========================
    // HEADER
    // =========================
    // Large "SHOPEASE" header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(32);
    doc.setTextColor(...BRAND_DARK);
    doc.text("SHOPEASE", 14, 25);

    // Tagline
    doc.setFont("helvetica", "italic"); // Italic for style
    doc.setFontSize(10);
    doc.setTextColor(...BRAND_GRAY);
    doc.text("Elevate Your Style", 14, 31);

    // Invoice Details (Top Right)
    const date = new Date(order.created_at).toLocaleDateString();
    const invoiceId = `SE-${order.user_specific_id || order.id}`; // SE for ShopEase

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...BRAND_DARK);
    // Align right
    doc.text(`Invoice #: ${invoiceId}`, 150, 25);
    doc.text(`Date: ${date}`, 150, 31);

    // =========================
    // ADDRESS SECTION
    // =========================
    const address = order.address || {};
    const fullName = address.full_name || "Customer";
    const street = address.address_line || address.street || "";
    const city = address.city || "";
    const pincode = address.pincode || "";

    // Helper to draw address
    const drawAddress = (title, x, y) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(...BRAND_DARK);
        doc.text(title.toUpperCase(), x, y); // Uppercase title for premium feel

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(...BRAND_GRAY);
        doc.text(fullName, x, y + 6);
        doc.text(street, x, y + 11);
        doc.text(`${city}, ${pincode}`, x, y + 16);
    };

    // Bill To (Left)
    drawAddress("Bill To", 14, 50);

    // Ship To (Right / Center-Right)
    drawAddress("Ship To", 110, 50);

    // Line Separator
    doc.setDrawColor(...BRAND_GRAY);
    doc.setLineWidth(0.1);
    doc.line(14, 75, 196, 75);

    // =========================
    // PRODUCT TABLE
    // =========================
    const tableColumn = ["Item Description", "Qty", "Unit Price", "Total"];
    const tableRows = [];

    order.items.forEach((item) => {
        const desc = item.product_name || "Item";
        const qty = item.quantity;
        const price = item.price || 0;
        const total = qty * price;

        tableRows.push([
            desc,
            qty,
            `Rs. ${price.toFixed(2)}`,
            `Rs. ${total.toFixed(2)}`,
        ]);
    });

    autoTable(doc, {
        startY: 80,
        head: [tableColumn],
        body: tableRows,
        theme: "plain", // Cleaner look
        headStyles: {
            fillColor: BRAND_DARK,
            textColor: WHITE,
            fontStyle: "bold",
            halign: "left",
            cellPadding: 4,
        },
        styles: {
            fontSize: 10,
            cellPadding: 4,
            textColor: BRAND_GRAY,
        },
        columnStyles: {
            0: { cellWidth: 80, fontStyle: "bold", textColor: BRAND_DARK }, // Description darker
            2: { halign: "right" },
            3: { halign: "right", fontStyle: "bold", textColor: BRAND_DARK },
        },
        alternateRowStyles: {
            fillColor: [249, 250, 251], // Very light gray for stripe
        },
    });

    // =========================
    // CALCULATIONS
    // =========================
    const finalY = doc.lastAutoTable.finalY + 15;
    const subtotal = order.total_amount || 0;
    const discount = order.discount_amount || 0;
    const totalPaid = subtotal - discount;

    const rightX = 140;
    const valueX = 195;

    doc.setFontSize(10);
    doc.setTextColor(...BRAND_GRAY);

    doc.text("Subtotal:", rightX, finalY);
    doc.text(`Rs. ${subtotal.toFixed(2)}`, valueX, finalY, { align: "right" });

    if (discount > 0) {
        doc.text("Discount:", rightX, finalY + 6);
        doc.text(`-Rs. ${discount.toFixed(2)}`, valueX, finalY + 6, { align: "right" });
    }

    // Divider for total
    doc.setDrawColor(...BRAND_DARK);
    doc.line(rightX, finalY + 9, valueX, finalY + 9);

    // Total Paid
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(...BRAND_DARK);
    doc.text("Total Paid:", rightX, finalY + 16);
    doc.text(`Rs. ${totalPaid.toFixed(2)}`, valueX, finalY + 16, { align: "right" });

    // =========================
    // FOOTER
    // =========================
    const pageHeight = doc.internal.pageSize.height;

    // Bottom line
    doc.setDrawColor(...ACCENT_LAVENDER);
    doc.setLineWidth(1);
    doc.line(14, pageHeight - 25, 196, pageHeight - 25);

    doc.setFont("helvetica", "bolditalic");
    doc.setFontSize(10);
    doc.setTextColor(...BRAND_DARK);
    doc.text("Thank you for shopping with ShopEase!", 105, pageHeight - 15, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...BRAND_GRAY);
    doc.text("For support, visit: shopease.com/help", 105, pageHeight - 10, { align: "center" });

    // Save PDF
    doc.save(`Invoice_${invoiceId}.pdf`);
};
