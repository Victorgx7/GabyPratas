export function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(value) || 0);
}

export function buildWhatsAppOrderUrl(items, subtotal, phone = "5519999999999") {
  const lines = [
    "Olá! Gostaria de finalizar meu pedido na *NOIRÉ Joias*:",
    "",
  ];

  items.forEach((item, index) => {
    const itemTotal = item.preco * item.quantidade;
    lines.push(
      `${index + 1}. *${item.nome}*` +
        `\n   Material: ${item.material}` +
        `\n   Quantidade: ${item.quantidade}` +
        `\n   Valor unitário: ${formatCurrency(item.preco)}` +
        `\n   Subtotal: ${formatCurrency(itemTotal)}`
    );
    lines.push("");
  });

  lines.push(`*Total do Pedido: ${formatCurrency(subtotal)}*`);
  lines.push("");
  lines.push("Poderia confirmar a disponibilidade e as opções de envio?");

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}
