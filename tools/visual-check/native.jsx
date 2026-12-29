import React from 'react';
import {View} from 'react-native';
export const useFonts=()=>[true,null];
export const useSafeAreaInsets=()=>({top:0,bottom:0,left:0,right:0});
export const SafeAreaView=View;
export const SafeAreaProvider=({children})=>children;
export const Paths={cache:'/tmp/'};
export class Directory { constructor(){this.exists=false;} }
export class File { constructor(){this.exists=false;} }
export const randomUUID=()=>crypto.randomUUID();
export const printToFileAsync=async()=>{throw new Error('Native PDF only');};
export const isAvailableAsync=async()=>false;
export const shareAsync=async()=>{};
const secureFixture = new Map();
const markerFixtureKey = 'tassla.account-deletion.v1.00000000-0000-4000-8000-000000000002';
if (new URLSearchParams(location.search).get('accountMarker') === 'pending') secureFixture.set(markerFixtureKey, 'pending');
export const getItemAsync=async(key)=>secureFixture.get(key)??null;
export const setItemAsync=async(key,value)=>{secureFixture.set(key,value);};
export const deleteItemAsync=async(key)=>{secureFixture.delete(key);};

export const selectionAsync=async()=>{globalThis.__tasslaHapticCalls=(globalThis.__tasslaHapticCalls??0)+1;if(new URLSearchParams(location.search).get("hapticsReject")==="true")throw new Error("Synthetic unavailable haptics");};

export const launchImageLibraryAsync=async()=>({canceled:true});
export const ImageManipulator={};
export const SaveFormat={};
export const CryptoDigestAlgorithm={};
export const digest=async()=>{throw new Error('Unavailable in visual fixtures')};
export const getRandomValues=()=>{throw new Error('Unavailable in visual fixtures')};
