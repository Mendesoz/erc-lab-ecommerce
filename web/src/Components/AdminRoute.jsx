import { Navigate } from 'react-router-dom';

export default function AdminRoute({ children }) {
    // 1. Pega os dados do usuário salvos no navegador
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    // 2. Se não tem usuário, não tem token, ou NÃO É ADMIN
    if (!user || !token || !user.isAdmin) {
        // Redireciona para a Home (ou Login)
        return <Navigate to="/" replace />;
    }

    // 3. Se for Admin, deixa passar e renderiza a página
    return children;
}