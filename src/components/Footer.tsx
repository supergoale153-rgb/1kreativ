import { GraduationCap } from 'lucide-react';

export default function Footer(){

return (

<footer className="bg-gray-900 text-white py-12">

<div className="max-w-7xl mx-auto px-4 flex justify-between items-center">

<div className="flex items-center gap-3">

<div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
<GraduationCap className="text-white"/>
</div>

<span className="font-bold text-lg">
Kretiv
</span>

</div>


<p className="text-gray-400 text-sm">
2026 Kretiv
</p>


</div>

</footer>

);

}