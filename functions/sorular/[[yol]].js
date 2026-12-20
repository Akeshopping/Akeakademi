// /sorular ve altındaki her adres: kaynak soru dosyaları (cevap anahtarı içerir) web'den sunulmaz (bkz. lib/yol-koruma.js). Her yöntem için 404 + no-store.
import { korumaYaniti } from "../../lib/yol-koruma.js";
export const onRequest = () => korumaYaniti();
