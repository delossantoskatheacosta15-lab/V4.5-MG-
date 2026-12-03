import AvisoBorradorPedido from "../components/avisos/AvisoBorradorPedido";

export default function StartLayout({ children }) {
  return (
    <>
      {children}
      <AvisoBorradorPedido />
    </>
  );
}
