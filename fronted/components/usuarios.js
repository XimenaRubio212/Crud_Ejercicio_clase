export const AgregarUsuario = (contenedor, usuario) => {
    const card = document.createElement('div');
    card.classList.add('usuario-card');

    card.innerHTML = `
        <div class="usuario-card__header">
            <button class="btn btn-eliminar" data-id="${usuario.id}">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
        <div class="usuario-card__body">
            <p><strong>Nombre:</strong> ${usuario.nombre}</p>
            <p><strong>Documento:</strong> ${usuario.documento}</p>
            <p><strong>Correo:</strong> ${usuario.correo}</p>
            <p><strong>Ciudad:</strong> ${usuario.ciudad_nombre}</p>
            <p><strong>Género:</strong> ${usuario.genero_nombre}</p>
        </div>
        <div class="usuario-card__actions">
            <button class="btn btn-editar" data-id="${usuario.id}">Editar</button>
        </div>
    `;

    contenedor.appendChild(card);
}