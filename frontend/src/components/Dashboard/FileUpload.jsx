import { useState } from "react";
import api from "../../api/axios";

const FileUpload = ({ token, onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState("");

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setStatus("");
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setStatus("Por favor, selecciona un archivo primero.");
            return;
        }
        setStatus("Subiendo...");

        const formData = new FormData();
        formData.append("archivo", file);

        try {
            const response = await api.post("upload/", formData, {
                headers: {
                    "Authorization": `Token ${token}`,
                    "Content-Type": "multipart/form-data", // Importante para subir archivos
                }
            });
            setStatus("Archivo subido con éxito.");
            setFile(null);

            if (onUploadSuccess) onUploadSuccess();

        } catch (error) {
            console.error(error);
            const msg = error.response?.data ? JSON.stringify(error.response.data) : "Error de conexión";
            setStatus(msg);
        }
    };

    return (
        <div className="w-fit">

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">

                <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">
                    Sube tu estado de cuenta
                </h2>

                <label className="group flex flex-col items-center p-4 justify-center border-2 border-slate-300 border-dashed rounded-2xl cursor-pointer bg-slate-50 hover:bg-blue-50 hover:border-blue-400 transition-all duration-300 ease-in-out" >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <svg
                            className="w-12 h-12 mb-4 text-slate-400 group-hover:text-blue-500 transition-colors"
                            aria-hidden="true"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 20 16"
                        >
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2" />
                        </svg>

                        {/* Texto condicional: ¿Hay archivo o no? */}
                        {file ? (
                            <div className="text-center px-4">
                                <p className="text-sm font-semibold text-blue-600 break-all">
                                    {file.name}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Clic para cambiar archivo
                                </p>
                            </div>
                        ) : (
                            <div className="text-center">
                                <p className="mb-2 text-sm text-slate-500">
                                    <span className="font-semibold">Haz clic para subir</span> o arrastra aquí
                                </p>
                                <p className="text-xs text-slate-400">PDF (Max. 5MB)</p>
                            </div>
                        )}
                    </div>

                    <input
                        type="file"
                        className="hidden"
                        accept=".pdf"
                        onChange={handleFileChange}
                    />
                </label>

                {file && <div className="mt-6 space-y-3 ">
                    <button onClick={handleUpload} className="w-full py-3 px-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-md shadow-blue-500/30 transition-all duration-200 animate-in fade-in slide-in-from-bottom-2">
                        {status === '⏳ Subiendo...' ? 'Procesando...' : 'Procesar Documento'}
                    </button>

                    {status &&
                        (<div className={`p-3 rounded-lg text-sm text-center font-medium border animate-in fade-in zoom-in-95
                            ${status.includes('❌') || status.includes('⚠️')
                                ? 'bg-red-50 text-red-600 border-red-100'
                                : 'bg-green-50 text-green-600 border-green-100'
                            }`} >
                            {status}
                        </div>
                        )}
                </div>}

            </div>
        </div>

    );
};

export default FileUpload;