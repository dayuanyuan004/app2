import React, { useState, useRef, useEffect } from 'react';
import { 
    Settings, ChevronRight, LogOut, CreditCard, HelpCircle, Star, MessageSquare, Send, 
    Battery, Zap, Music, Globe, Signal, Menu, X, Router, Wifi, Gamepad2, Activity, 
    Smartphone, Edit3, CheckCircle, AlertCircle, Trash2, RefreshCw, Link, ChevronLeft,
    Smile, Ghost, Sparkles, User as UserIcon, Plus, Mic, Palette, Tag, Sliders,
    ScanLine, Power, MessageCircle, MonitorSmartphone, LayoutGrid, Check, ChevronRight as ChevronRightIcon
} from 'lucide-react';
import VirtualRobot from '../components/VirtualRobot';
import { Device, DeploymentStatus } from '../types';

interface ProfileProps {
    onNavigate?: (page: string, id?: string) => void;
    initialShowSidebar?: boolean;
    devices?: Device[];
    deviceDeployments?: Record<string, DeploymentStatus>;
    previewDeviceId?: string | null;
}

const Profile: React.FC<ProfileProps> = ({ 
    onNavigate, 
    initialShowSidebar = false, 
    devices = [],
    deviceDeployments = {},
    previewDeviceId
}) => {
  const [robotAction, setRobotAction] = useState<'idle' | 'wave' | 'groove' | 'cute' | 'wild' | 'elegant' | 'weird'>('idle');
  const [animationTrigger, setAnimationTrigger] = useState(0);
  const [playbackMode, setPlaybackMode] = useState<'once' | 'triple'>('once');
  const [showSidebar, setShowSidebar] = useState(initialShowSidebar);
  const [currentDeviceIndex, setCurrentDeviceIndex] = useState(0);
  const [roleMessage, setRoleMessage] = useState<string | null>(null);
  const [systemToast, setSystemToast] = useState<string | null>(null);
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  
  const [deviceRoles, setDeviceRoles] = useState<Record<string, string>>({});
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  
  // Hardware States
  const [connectionMode, setConnectionMode] = useState<'wifi' | 'ap'>('wifi');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isRemoteBound, setIsRemoteBound] = useState(true);

  // Modal States
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [showRemoteModal, setShowRemoteModal] = useState(false);
  const [showPersonalityModal, setShowPersonalityModal] = useState(false);
  const [showDeviceListModal, setShowDeviceListModal] = useState(false);

  // Custom Personality State
  const [customName, setCustomName] = useState('');
  const [customGender, setCustomGender] = useState<'male' | 'female'>('female');
  const [customTag, setCustomTag] = useState('热血');
  const [customPhrase, setCustomPhrase] = useState('');

  const personalityTags = ['热血', '傲娇', '呆萌', '高冷', '腹黑', '温柔'];

  const touchStartX = useRef<number | null>(null);
  const touchCurrentX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      touchCurrentX.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchCurrentX.current !== null) {
      const deltaX = touchCurrentX.current - touchStartX.current;
      if (deltaX < -40) {
        setShowSidebar(false);
      }
    }
    touchStartX.current = null;
    touchCurrentX.current = null;
  };

  const [roles, setRoles] = useState([
      { id: 'weird', name: '怪叔叔', icon: Ghost, msg: '嘿嘿...小朋友...' },
      { id: 'cute', name: '萝莉', icon: Smile, msg: '欧尼酱~ 抱抱!' },
      { id: 'wild', name: '原始人', icon: Zap, msg: '乌拉! 乌拉!!' },
      { id: 'elegant', name: '御姐', icon: Sparkles, msg: '嗯？有事找我吗？' },
  ]);

  const floatingSkills = [
      { id: 'fs1', label: '和我讲英文试试', icon: Globe, action: 'elegant', response: 'Hello there! Nice to meet you.', pos: 'top-[18%] left-[8%]' },
      { id: 'fs2', label: '想和我握手吗', icon: HandIcon, action: 'wave', response: '很高兴认识你！(握手)', pos: 'top-[28%] right-[8%]' },
      { id: 'fs3', label: '展示一下开心', icon: Smile, action: 'cute', response: '今天心情超级棒！✨', pos: 'bottom-[38%] left-[10%]' },
  ];

  function HandIcon(props: any) {
      return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>;
  }

  useEffect(() => {
      if (devices.length > 0 && Object.keys(deviceRoles).length === 0) {
          const initialRoles: Record<string, string> = {};
          devices.forEach(d => { initialRoles[d.id] = 'cute'; });
          setDeviceRoles(initialRoles);
      }
  }, [devices]);

  useEffect(() => {
      if (previewDeviceId && devices.length > 0) {
          const index = devices.findIndex(d => d.id === previewDeviceId);
          if (index !== -1) {
              setSlideDirection(index > currentDeviceIndex ? 'next' : 'prev');
              setCurrentDeviceIndex(index);
          }
      }
  }, [previewDeviceId, devices]);

  const currentDevice = devices.length > 0 ? devices[currentDeviceIndex] : null;
  
  useEffect(() => {
      if (currentDevice) {
          const savedRole = deviceRoles[currentDevice.id] || 'cute';
          setActiveRoleId(savedRole);
          setRobotAction(savedRole as any);
          setPlaybackMode('triple'); 
          setAnimationTrigger(prev => prev + 1); 
      }
  }, [currentDeviceIndex, currentDevice, deviceRoles]);

  const isOffline = currentDevice ? currentDevice.status !== '在线' : true;
  const onlineCount = devices.filter(d => d.status === '在线').length;

  const showSystemTip = (msg: string) => {
      setSystemToast(msg);
      setTimeout(() => setSystemToast(null), 2500);
  };

  const handleDiagnose = () => {
      if (isOffline) return;
      setIsDiagnosing(true);
      setShowSidebar(false);
      setTimeout(() => {
          setIsDiagnosing(false);
          showSystemTip('深度自检已完成：硬件状态良好');
      }, 2000);
  };

  const triggerRole = (roleId: string, msg: string) => {
      if (isOffline) { 
        showSystemTip('设备离线，无法互动'); 
        return; 
      }
      if (currentDevice) { 
          setDeviceRoles(prev => ({ ...prev, [currentDevice.id]: roleId })); 
          setActiveRoleId(roleId);
          setRobotAction(roleId as any);
      }
      setPlaybackMode('triple'); 
      setAnimationTrigger(prev => prev + 1); 
      setRoleMessage(msg);
      setTimeout(() => setRoleMessage(null), 4000);
  };

  const triggerQuickSkill = (skill: typeof floatingSkills[0]) => {
      if (isOffline) return;
      setPlaybackMode('once'); 
      setRobotAction(skill.action as any);
      setAnimationTrigger(prev => prev + 1); 
      setRoleMessage(skill.response);
      setTimeout(() => {
          setRoleMessage(null);
          setRobotAction('idle');
      }, 3000);
  };

  const handleSwitchDevice = (index: number) => {
      setSlideDirection(index > currentDeviceIndex ? 'next' : 'prev');
      setCurrentDeviceIndex(index);
      setShowDeviceListModal(false);
      showSystemTip(`已切换至: ${devices[index].name}`);
  };

  return (
    <div className="h-full w-full bg-[#050505] overflow-hidden text-white selection:bg-cyan-500/30 relative flex flex-col">
      
      {/* 1. SIDEBAR BACKDROP */}
      <div 
        className={`fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm backdrop-transition ${showSidebar ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`} 
        onClick={() => setShowSidebar(false)} 
      />
      
      {/* 2. SIDEBAR CARD */}
      <div 
        className={`fixed inset-y-0 left-0 w-[75%] max-w-[340px] bg-[#121212] z-[110] shadow-[25px_0_70px_rgba(0,0,0,0.9)] border-r border-white/5 rounded-r-[2.8rem] flex flex-col overflow-hidden sidebar-card-transition ${showSidebar ? 'translate-x-0' : '-translate-x-full'}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
          <div className="p-6 pt-12 border-b border-white/5 bg-gradient-to-b from-[#1A1A1A] to-[#121212]">
              <div className="flex flex-col items-center text-center space-y-3">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-cyan-500/30 p-0.5 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
                      <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=DaYuanYuan" className="w-full h-full object-cover rounded-full bg-white/5" alt="Avatar" />
                  </div>
                  <div>
                      <h2 className="text-lg font-black text-white tracking-tight">大圆圆</h2>
                      <div className="flex items-center justify-center space-x-2 mt-1">
                          <span className="px-2 py-0.5 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-400 text-[8px] font-black uppercase tracking-widest rounded border border-amber-500/30">Pro Member</span>
                      </div>
                  </div>
              </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-1.5 no-scrollbar">
              <div className="px-4 py-2 text-[9px] font-black text-slate-600 uppercase tracking-[0.25em]">控制台</div>
              
              <button onClick={() => { onNavigate && onNavigate('devices'); setShowSidebar(false); }} className="w-full p-3.5 flex items-center justify-between rounded-2xl hover:bg-white/5 transition-all group text-left">
                  <div className="flex items-center space-x-3">
                      <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl shrink-0"><MonitorSmartphone className="w-4 h-4" /></div>
                      <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-300 block group-hover:text-white truncate">设备管理</span>
                          <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">{devices.length} 台设备</span>
                      </div>
                  </div>
              </button>

              <button onClick={() => { setShowConnectionModal(true); setShowSidebar(false); }} className="w-full p-3.5 flex items-center justify-between rounded-2xl hover:bg-white/5 transition-all group text-left">
                  <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-xl shrink-0 ${connectionMode === 'wifi' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-purple-500/10 text-purple-400'}`}>
                          {connectionMode === 'wifi' ? <Wifi className="w-4 h-4" /> : <Router className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-300 block group-hover:text-white">连接模式</span>
                          <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider truncate">{connectionMode === 'wifi' ? 'Wi-Fi' : 'Direct'}</span>
                      </div>
                  </div>
              </button>

              <button onClick={() => { setShowRemoteModal(true); setShowSidebar(false); }} className="w-full p-3.5 flex items-center justify-between rounded-2xl hover:bg-white/5 transition-all group text-left">
                  <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-xl shrink-0 ${isRemoteBound ? 'bg-green-500/10 text-green-400' : 'bg-slate-800 text-slate-500'}`}><Gamepad2 className="w-4 h-4" /></div>
                      <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-300 block group-hover:text-white">物理遥控</span>
                          <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider truncate">{isRemoteBound ? '已绑定' : '未绑定'}</span>
                      </div>
                  </div>
              </button>

              <button onClick={handleDiagnose} disabled={isOffline} className={`w-full p-3.5 flex items-center justify-between rounded-2xl transition-all group text-left ${isOffline ? 'opacity-30' : 'hover:bg-white/5 active:bg-white/10'}`}>
                  <div className="flex items-center space-x-3">
                      <div className="p-2 bg-yellow-500/10 text-yellow-500 rounded-xl shrink-0"><ScanLine className={`w-4 h-4 ${isDiagnosing ? 'animate-spin' : ''}`} /></div>
                      <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-300 block group-hover:text-white">系统自检</span>
                          <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">健康度检测</span>
                      </div>
                  </div>
              </button>

              <div className="my-4 h-px bg-white/5 mx-4"></div>
              <div className="px-4 py-2 text-[9px] font-black text-slate-600 uppercase tracking-[0.25em]">账户</div>

              {[{ id: 'collections', label: '我的收藏', icon: Star, color: 'text-yellow-400' }, { id: 'works-published', label: '发布作品', icon: Send, color: 'text-cyan-400' }, { id: 'comments', label: '我的评论', icon: MessageSquare, color: 'text-blue-400' }, { id: 'wallet', label: '钱包中心', icon: CreditCard, color: 'text-green-400' }].map((item) => (
                  <button key={item.id} onClick={() => { if(onNavigate) onNavigate(item.id); setShowSidebar(false); }} className="w-full p-3.5 flex items-center justify-between rounded-2xl hover:bg-white/5 transition-all group">
                      <div className="flex items-center space-x-3 shrink-0"><item.icon className={`w-4 h-4 ${item.color} opacity-80 group-hover:scale-110 transition-transform`} /><span className="text-xs font-bold text-slate-300 group-hover:text-white">{item.label}</span></div>
                      <ChevronRight className="w-3 h-3 text-slate-700" />
                  </button>
              ))}
          </div>
          <div className="p-5 border-t border-white/5"><button className="w-full flex items-center justify-center space-x-2 text-red-500/80 font-black text-[10px] uppercase tracking-[0.2em] p-3 rounded-xl hover:bg-red-500/10 active:scale-95 transition-all"><LogOut className="w-3.5 h-3.5" /><span>退出登录</span></button></div>
      </div>

      {/* --- UNIFIED SYSTEM TOAST --- */}
      {systemToast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[150] bg-white text-black px-6 py-3 rounded-full shadow-2xl flex items-center animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-none border border-black/5">
              <Check className="w-4 h-4 mr-2 text-green-500" strokeWidth={3} />
              <span className="text-[11px] font-black uppercase tracking-widest">{systemToast}</span>
          </div>
      )}

      {/* --- HERO SECTION (Reduced to 78% for S24 compatibility) --- */}
      <div 
        className="relative h-[78%] min-h-[480px] w-full bg-gradient-to-b from-[#1a1a1a] to-[#0C0C0C] flex flex-col items-center justify-center overflow-hidden shrink-0"
      >
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[100px] transition-all duration-1000 ${isOffline ? 'bg-white/5' : 'bg-cyan-500/5'}`}></div>
          <div className="absolute inset-0 bg-[linear-gradient(transparent_1px,_#ffffff05_1px)] bg-[size:40px_40px] [mask-image:linear-gradient(to_bottom,black,transparent)]"></div>

          {/* TOP BAR */}
          <div className="absolute top-0 left-0 right-0 p-5 pt-10 flex justify-between items-center z-30 bg-gradient-to-b from-[#050505]/60 to-transparent backdrop-blur-[2px]">
              <button 
                onClick={() => setShowSidebar(true)} 
                className="flex items-center space-x-3 group active:scale-90 transition-all duration-300"
              >
                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/20 p-0.5 bg-black/40 shadow-xl group-hover:border-cyan-500/50 transition-colors">
                      <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=DaYuanYuan" className="w-full h-full object-cover rounded-full" alt="Avatar" />
                  </div>
                  <div className="flex flex-col items-start leading-none">
                      <span className="text-[10px] font-black text-white uppercase tracking-tight group-hover:text-cyan-400 transition-colors">Hi, 大圆圆</span>
                      <span className="text-[8px] font-black text-white/40 uppercase mt-0.5 tracking-widest">PERSONAL CENTER</span>
                  </div>
              </button>

              <button onClick={() => setShowDeviceListModal(true)} className="flex items-center space-x-3 bg-black/40 backdrop-blur-md border border-white/10 pl-4 pr-3 py-2 rounded-full shadow-2xl transition-all active:scale-95">
                  <div className="flex flex-col items-start mr-1 text-left">
                      <div className="flex items-center space-x-1.5">
                          <div className={`w-1.5 h-1.5 rounded-full ${onlineCount > 0 ? 'bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]' : 'bg-slate-500'}`}></div>
                          <span className="text-[10px] font-[1000] uppercase tracking-wider text-white">{currentDevice?.name || '我的设备'}</span>
                      </div>
                      <span className="text-[8px] font-bold text-slate-500 uppercase ml-3">{(currentDeviceIndex !== -1 ? currentDeviceIndex + 1 : 1)} / {devices.length} 设备</span>
                  </div>
                  <div className="w-px h-6 bg-white/10"></div>
                  <div className={`flex items-center space-x-1 ${isOffline ? 'text-slate-500' : 'text-green-400'}`}>
                      <Battery className="w-3 h-3 fill-current" />
                      <span className="text-[10px] font-black font-mono">{isOffline ? '--' : `${currentDevice?.battery}%`}</span>
                  </div>
              </button>
          </div>

          {/* SPEECH BUBBLE - Positioned relative to the restored robot position */}
          {roleMessage && (
              <div className="absolute top-[14%] left-1/2 -translate-x-1/2 animate-in zoom-in slide-in-from-bottom-4 duration-300 z-[100] pointer-events-none">
                  <div className="bg-white/90 backdrop-blur-2xl text-black px-6 py-4 rounded-[2rem] rounded-bl-none font-[1000] text-[13px] shadow-[0_25px_60px_rgba(0,0,0,0.6)] border border-white/50 max-w-[220px] text-center relative animate-bounce-subtle pointer-events-auto">
                      {roleMessage}
                      <div className="absolute bottom-[-6px] left-[15px] w-4 h-4 bg-white/90 backdrop-blur-2xl rotate-45 border-r border-b border-white/50"></div>
                  </div>
              </div>
          )}

          {/* ROBOT VISUAL AREA */}
          <div className="relative z-10 w-full h-full flex items-center justify-center pb-8">
              {!isOffline && currentDevice && floatingSkills.map((skill, idx) => (
                  <button
                      key={skill.id}
                      onClick={() => triggerQuickSkill(skill)}
                      className={`absolute ${skill.pos} z-20 flex items-center space-x-2 bg-white/5 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full shadow-xl hover:bg-cyan-500/10 hover:border-cyan-500/30 active:scale-95 transition-all animate-in zoom-in duration-500`}
                      style={{ animationDelay: `${idx * 200 + 500}ms` }}
                  >
                      <div className="p-1 bg-cyan-500/20 rounded-full">
                        <skill.icon className="w-3 h-3 text-cyan-300" />
                      </div>
                      <span className="text-[10px] font-[1000] text-white/90 uppercase tracking-tight">{skill.label}</span>
                  </button>
              ))}

              <div className={`transform transition-all duration-500 w-full h-full flex flex-col items-center justify-center ${slideDirection === 'next' ? 'anim-slide-next' : 'anim-slide-prev'}`}>
                  <div className="transform scale-[1.24] translate-y-24 transition-transform duration-500">
                      <VirtualRobot 
                        isDancing={robotAction !== 'idle' || !!(currentDevice && deviceDeployments[currentDevice.id])} 
                        animationStyle={robotAction === 'idle' ? undefined : robotAction} 
                        animationTrigger={animationTrigger}
                        playbackMode={playbackMode}
                        showStatus={false}
                        isOffline={isOffline}
                      />
                  </div>
              </div>
          </div>
      </div>

      {/* --- CONTENT SECTION --- */}
      <div className="flex-1 bg-[#0C0C0C] relative z-20 -mt-20 rounded-t-[3rem] shadow-[0_-15px_50px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden border-t border-white/5">
           <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mt-4 mb-2"></div>
           
           <div className="flex-1 px-8 flex flex-col justify-start pt-4">
                <div className="flex items-end justify-between mb-4">
                    <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.25em] ml-1">Personality Console</h2>
                    <div className="flex items-center space-x-1.5">
                        <div className="w-1 h-1 bg-cyan-500 rounded-full animate-pulse"></div>
                        <span className="text-[9px] font-black text-cyan-500/70 uppercase">Ready</span>
                    </div>
                </div>

                <div className="w-full bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-3 flex items-center overflow-x-auto no-scrollbar snap-x shadow-2xl">
                   <div className="flex space-x-3 px-1">
                       {roles.map((role) => {
                           const isActive = activeRoleId === role.id;
                           return (
                           <button 
                             key={role.id} 
                             onClick={() => triggerRole(role.id, role.msg)}
                             disabled={isOffline}
                             className={`flex-shrink-0 w-16 h-16 rounded-[1.8rem] flex flex-col items-center justify-center transition-all active:scale-95 snap-center border 
                                 ${isOffline ? 'opacity-30 grayscale cursor-not-allowed' : 
                                   isActive ? 'bg-white text-black border-white scale-105 shadow-xl shadow-white/20' : 
                                   'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10 hover:text-slate-300'
                                 }`}
                           >
                               <role.icon className={`w-5 h-5 mb-1.5 ${isActive ? 'text-black' : 'text-current'}`} strokeWidth={isActive ? 2.5 : 2} />
                               <span className={`text-[9px] font-black uppercase tracking-widest`}>{role.name}</span>
                           </button>
                       )})}
                       <button onClick={() => setShowPersonalityModal(true)} disabled={isOffline} className={`flex-shrink-0 w-16 h-16 rounded-[1.8rem] flex flex-col items-center justify-center border border-dashed border-white/20 ${isOffline ? 'opacity-20' : 'bg-white/5 text-slate-400 hover:bg-white/10 transition-colors group'}`}>
                           <Plus className="w-5 h-5 mb-1.5 group-hover:rotate-90 transition-transform" />
                           <span className="text-[9px] font-black uppercase tracking-widest">New</span>
                       </button>
                   </div>
               </div>
           </div>
           
           <div className="h-24 shrink-0"></div>
      </div>

      {/* --- MODALS --- */}
      {showDeviceListModal && (
          <div className="fixed inset-0 z-[160] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-6 animate-in fade-in duration-200" onClick={() => setShowDeviceListModal(false)}>
              <div className="bg-[#1A1A1A] w-full max-w-sm rounded-t-[2.5rem] sm:rounded-[2.5rem] border border-white/10 p-8 shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => setShowDeviceListModal(false)} className="absolute top-6 right-6 p-2 rounded-full bg-white/5 text-slate-400 hover:text-white transition-colors active:scale-90"><X className="w-5 h-5" /></button>
                  <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-500/10"><MonitorSmartphone className="w-8 h-8 text-cyan-400" /></div>
                      <h3 className="text-xl font-black text-white uppercase tracking-tight">切换机器人</h3>
                  </div>
                  <div className="space-y-2 mb-6">
                      {devices.map((device, idx) => {
                          const isSelected = currentDevice?.id === device.id;
                          const isOnline = device.status === '在线';
                          return (
                              <button 
                                  key={device.id}
                                  onClick={() => handleSwitchDevice(idx)}
                                  className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all active:scale-[0.98] ${isSelected ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'}`}
                              >
                                  <div className="flex items-center space-x-3">
                                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isSelected ? 'bg-cyan-500 text-black' : 'bg-white/5'}`}><Smartphone className="w-4 h-4" /></div>
                                      <div className="text-left"><div className="font-bold text-sm uppercase">{device.name}</div><div className="text-[9px] font-mono opacity-50">{device.serialNumber}</div></div>
                                  </div>
                                  <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-slate-700'}`}></div>
                              </button>
                          );
                      })}
                  </div>
                  <button 
                    onClick={() => { onNavigate && onNavigate('devices'); setShowDeviceListModal(false); }}
                    className="w-full py-4 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all"
                  >
                      进入详细管理页
                  </button>
              </div>
          </div>
      )}

      {showPersonalityModal && (
          <div className="fixed inset-0 z-[170] bg-black/95 backdrop-blur-md flex items-end sm:items-center justify-center animate-in fade-in duration-300">
              <div className="bg-[#121212] border border-white/5 w-full sm:w-[420px] rounded-t-[3rem] sm:rounded-[3rem] p-10 shadow-2xl animate-in slide-in-from-bottom duration-500">
                  <div className="flex justify-between items-center mb-10">
                      <h2 className="text-2xl font-black text-white tracking-tight uppercase">Custom Avatar</h2>
                      <button onClick={() => setShowPersonalityModal(false)} className="p-3 rounded-full bg-white/5 text-slate-400 hover:text-white transition-colors active:scale-90">
                          <X className="w-7 h-7" />
                      </button>
                  </div>

                  <div className="space-y-8 no-scrollbar overflow-y-auto max-h-[65vh] px-1 pb-4">
                      <div className="space-y-3">
                          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">角色名称</label>
                          <div className="bg-[#222222] rounded-[1.2rem] border border-white/5 transition-all focus-within:border-white/20 shadow-inner">
                              <input 
                                type="text" 
                                value={customName} 
                                onChange={(e) => setCustomName(e.target.value)} 
                                placeholder="例如：霸道总裁" 
                                className="w-full bg-transparent px-6 py-5 text-sm font-bold text-white placeholder-slate-600 outline-none"
                              />
                          </div>
                      </div>

                      <div className="space-y-3">
                          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">性别设定</label>
                          <div className="flex bg-[#222222] rounded-[1.8rem] p-1.5 border border-white/5">
                              <button 
                                onClick={() => setCustomGender('male')} 
                                className={`flex-1 py-4 rounded-[1.5rem] text-xs font-black transition-all active:scale-95 ${customGender === 'male' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-900/20' : 'text-slate-500'}`}
                              >
                                男生
                              </button>
                              <button 
                                onClick={() => setCustomGender('female')} 
                                className={`flex-1 py-4 rounded-[1.5rem] text-xs font-black transition-all active:scale-95 ${customGender === 'female' ? 'bg-[#eb4899] text-white shadow-lg shadow-pink-500/20' : 'text-slate-500'}`}
                              >
                                女生
                              </button>
                          </div>
                      </div>

                      <div className="space-y-3">
                          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">性格标签</label>
                          <div className="flex space-x-2 overflow-x-auto no-scrollbar py-1">
                              {personalityTags.map(tag => {
                                  const isSelected = customTag === tag;
                                  return (
                                      <button 
                                        key={tag}
                                        onClick={() => setCustomTag(tag)}
                                        className={`flex-shrink-0 px-6 py-3 rounded-xl text-[11px] font-black transition-all active:scale-90 border border-transparent ${isSelected ? 'bg-white text-black shadow-xl' : 'bg-[#222222] text-slate-500 hover:bg-white/5'}`}
                                      >
                                          {tag}
                                      </button>
                                  )
                              })}
                          </div>
                      </div>

                      <div className="space-y-3">
                          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">口头禅 / 招呼语</label>
                          <div className="bg-[#222222] rounded-[1.2rem] border border-white/5 transition-all focus-within:border-white/20 shadow-inner">
                              <textarea 
                                value={customPhrase} 
                                onChange={(e) => setCustomPhrase(e.target.value)} 
                                placeholder="我是不会输给任何人的！" 
                                className="w-full h-32 bg-transparent px-6 py-5 text-sm font-bold text-white placeholder-slate-600 outline-none resize-none leading-relaxed"
                              />
                          </div>
                      </div>

                      <div className="space-y-3">
                          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest px-1">TTS 音色</label>
                          <button className="w-full bg-[#222222] border border-white/5 rounded-[1.2rem] p-5 flex items-center justify-between active:scale-[0.98] group transition-all">
                              <div className="flex items-center space-x-4">
                                  <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/5 shadow-inner">
                                      <Mic className="w-6 h-6" />
                                  </div>
                                  <div className="text-left">
                                      <div className="text-sm font-black text-slate-200">默认推荐</div>
                                      <div className="text-[10px] text-slate-600 font-bold uppercase mt-1">根据性格自动匹配</div>
                                  </div>
                              </div>
                              <ChevronRightIcon className="w-6 h-6 text-slate-700 group-hover:text-slate-400 transition-colors" />
                          </button>
                      </div>

                      <button 
                        onClick={() => {
                          const newRole = { id: `custom_${Date.now()}`, name: customName || '未命名', icon: UserIcon, msg: customPhrase || '你好！' };
                          setRoles([...roles, newRole]);
                          setShowPersonalityModal(false);
                          showSystemTip('新角色创建完成');
                        }} 
                        disabled={!customName} 
                        className={`w-full py-6 rounded-full font-[1000] uppercase tracking-[0.2em] text-xs shadow-2xl transition-all active:scale-95 ${!customName ? 'bg-white/10 text-slate-600 cursor-not-allowed' : 'bg-cyan-500 text-black shadow-cyan-900/40'}`}
                      >
                          保存并启用
                      </button>
                  </div>
              </div>
          </div>
      )}

      {showConnectionModal && (
          <div className="fixed inset-0 z-[160] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in" onClick={() => setShowConnectionModal(false)}>
              <div className="bg-[#1A1A1A] w-full max-w-sm rounded-[2.5rem] border border-white/10 p-8 shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => setShowConnectionModal(false)} className="absolute top-6 right-6 p-2 rounded-full bg-white/5 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
                  <div className="text-center mb-8">
                      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">{connectionMode === 'wifi' ? <Wifi className="w-8 h-8 text-cyan-400" /> : <Router className="w-8 h-8 text-purple-400" />}</div>
                      <h3 className="text-xl font-black text-white uppercase tracking-tight">连接方式</h3>
                  </div>
                  <div className="space-y-3">
                      <button onClick={() => { setConnectionMode('wifi'); setShowConnectionModal(false); showSystemTip('网络模式已切换至 Wi-Fi'); }} className={`w-full p-5 rounded-2xl border flex items-center justify-between transition-all ${connectionMode === 'wifi' ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'}`}>
                          <div className="flex items-center space-x-4"><Wifi className="w-6 h-6" /><div className="text-left"><div className="font-bold text-sm">Wifi 网络模式</div><div className="text-[10px] opacity-70">远程控制</div></div></div>
                          {connectionMode === 'wifi' && <CheckCircle className="w-5 h-5 fill-current" />}
                      </button>
                      <button onClick={() => { setConnectionMode('ap'); setShowConnectionModal(false); showSystemTip('已切换至热点直连模式'); }} className={`w-full p-5 rounded-2xl border flex items-center justify-between transition-all ${connectionMode === 'ap' ? 'bg-purple-500/10 border-purple-500 text-purple-400' : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'}`}>
                          <div className="flex items-center space-x-4"><Router className="w-6 h-6" /><div className="text-left"><div className="font-bold text-sm">AP 热点直连</div><div className="text-[10px] opacity-70">低延迟模式</div></div></div>
                          {connectionMode === 'ap' && <CheckCircle className="w-5 h-5 fill-current" />}
                      </button>
                  </div>
              </div>
          </div>
      )}

      {showRemoteModal && (
          <div className="fixed inset-0 z-[160] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in">
              <div className="bg-[#1A1A1A] w-full max-w-sm rounded-[2.5rem] border border-white/10 p-8 shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => setShowRemoteModal(false)} className="absolute top-6 right-6 p-2 rounded-full bg-white/5 text-slate-400 hover:text-white transition-colors active:scale-90"><X className="w-5 h-5" /></button>
                  <div className="text-center mb-8"><div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5"><Gamepad2 className="w-8 h-8 text-white" /></div><h3 className="text-xl font-black text-white uppercase tracking-tight">遥控器配置</h3></div>
                  {isRemoteBound ? (
                      <div className="space-y-4"><div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 flex items-center justify-center text-green-400 font-bold text-sm"><CheckCircle className="w-5 h-5 mr-2" /> 已绑定: RC-8821</div><button onClick={() => { setIsRemoteBound(false); setShowRemoteModal(false); showSystemTip('物理遥控已解除绑定'); }} className="w-full py-4 rounded-full bg-white/5 text-slate-400 font-black text-[11px] uppercase tracking-widest hover:text-red-400 hover:bg-red-500/10 transition-all">解除绑定</button></div>
                  ) : (
                      <div className="space-y-4"><button onClick={() => { setIsRemoteBound(true); setShowRemoteModal(false); showSystemTip('物理遥控绑定成功'); }} className="w-full py-4 bg-cyan-500 text-black rounded-full font-black text-[11px] uppercase tracking-widest shadow-lg">扫描并绑定</button></div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default Profile;