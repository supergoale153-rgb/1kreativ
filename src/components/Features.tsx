import { motion } from 'framer-motion';
import { BookOpen, FileText, Users, Star } from 'lucide-react';


const features = [
  {
    icon: BookOpen,
    title: 'Class Management',
    desc: 'Create and manage multiple classes easily'
  },
  {
    icon: FileText,
    title: 'File Sharing',
    desc: 'Share notes, exams and homework'
  },
  {
    icon: Users,
    title: 'Student Tracking',
    desc: 'Track student activity'
  },
  {
    icon: Star,
    title: 'Grading System',
    desc: 'Assign grades with feedback'
  }
];


export default function Features(){

return (

<section id="features" className="scroll-mt-20 py-20 bg-gray-50">

<div className="max-w-7xl mx-auto px-4">

<div className="text-center mb-16">

<h2 className="text-3xl font-bold text-gray-900">
Built for Education
</h2>

<p className="mt-4 text-gray-600">
Everything you need to manage a modern classroom
</p>

</div>


<div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

{features.map((feature,i)=>{

const Icon = feature.icon;

return (

<motion.div
key={i}
initial={{opacity:0,y:20}}
whileInView={{opacity:1,y:0}}
transition={{delay:i*0.1}}
className="bg-white rounded-2xl p-6 shadow-sm border"
>

<div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
<Icon className="text-blue-600"/>
</div>

<h3 className="font-semibold text-lg">
{feature.title}
</h3>

<p className="text-gray-600 text-sm mt-2">
{feature.desc}
</p>


</motion.div>

);

})}

</div>

</div>

</section>

);

} 