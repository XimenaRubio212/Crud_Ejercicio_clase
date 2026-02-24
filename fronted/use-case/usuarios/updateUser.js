// use-case/usuarios/updateUser.js
export const updateUser = async (id, userData) => {
    const url = `http://tu-api.com/usuarios/${id}`; // Cambia por tu URL
    const resp = await fetch(url, {
        method: 'PUT', // o 'PATCH'
        body: JSON.stringify(userData),
        headers: {
            'Content-Type': 'application/json'
        }
    });
    const updatedUser = await resp.json();
    return updatedUser;
}