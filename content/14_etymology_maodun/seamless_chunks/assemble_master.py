import struct
import subprocess
import os

def extract_valid_h264(inpath, outpath):
    with open(inpath, 'rb') as f:
        d = f.read()

    # avcC
    avcc = d.find(b'avcC')
    num_sps = d[avcc+9] & 0x1F
    pos = avcc + 10
    sps_list = []
    for _ in range(num_sps):
        sps_len = struct.unpack('>H', d[pos:pos+2])[0]
        pos += 2
        sps_list.append(d[pos:pos+sps_len])
        pos += sps_len
    num_pps = d[pos]
    pos += 1
    pps_list = []
    for _ in range(num_pps):
        pps_len = struct.unpack('>H', d[pos:pos+2])[0]
        pos += 2
        pps_list.append(d[pos:pos+pps_len])
        pos += pps_len

    # video trak
    trak_pos = []
    idx = 0
    while True:
        idx = d.find(b'trak', idx)
        if idx == -1: break
        trak_pos.append(idx - 4)
        idx += 4

    v_tdata = None
    for p in trak_pos:
        sz = struct.unpack('>I', d[p:p+4])[0]
        td = d[p:p+sz]
        hdlr = td.find(b'hdlr')
        if hdlr != -1 and td[hdlr+12:hdlr+16] == b'vide':
            v_tdata = td
            break

    stsz = v_tdata.find(b'stsz')
    pos = stsz + 8
    sample_size, num_samples = struct.unpack('>II', v_tdata[pos:pos+8])
    pos += 8
    sample_sizes = [struct.unpack('>I', v_tdata[pos+i*4:pos+(i+1)*4])[0] for i in range(num_samples)]

    stco = v_tdata.find(b'stco')
    pos = stco + 8
    num_chunks = struct.unpack('>I', v_tdata[pos:pos+4])[0]
    pos += 4
    chunk_offsets = [struct.unpack('>I', v_tdata[pos+i*4:pos+(i+1)*4])[0] for i in range(num_chunks)]

    stsc = v_tdata.find(b'stsc')
    pos = stsc + 8
    num_entries = struct.unpack('>I', v_tdata[pos:pos+4])[0]
    pos += 4
    stsc_entries = [struct.unpack('>III', v_tdata[pos+i*12:pos+(i+1)*12]) for i in range(num_entries)]

    chunk_counts = []
    for c_idx in range(1, num_chunks + 1):
        m = stsc_entries[0]
        for e in stsc_entries:
            if c_idx >= e[0]: m = e
            else: break
        chunk_counts.append(m[1])

    with open(outpath, 'wb') as out:
        for sps in sps_list: out.write(b'\x00\x00\x00\x01' + sps)
        for pps in pps_list: out.write(b'\x00\x00\x00\x01' + pps)
        
        s_idx = 0
        for c_idx in range(num_chunks):
            cnt = chunk_counts[c_idx]
            offset = chunk_offsets[c_idx]
            if c_idx >= 9:
                offset += 360
                
            cur_pos = offset
            for _ in range(cnt):
                sz = sample_sizes[s_idx]
                sample_bytes = d[cur_pos:cur_pos+sz]
                
                spos = 0
                while spos + 4 <= len(sample_bytes):
                    nal_len = struct.unpack('>I', sample_bytes[spos:spos+4])[0]
                    spos += 4
                    out.write(b'\x00\x00\x00\x01' + sample_bytes[spos:spos+nal_len])
                    spos += nal_len
                
                cur_pos += sz
                s_idx += 1
    print(f'{outpath}: Successfully wrote all {s_idx} frames')

extract_valid_h264('content/14_etymology_maodun/seamless_chunks/p1_real.mp4', 'content/14_etymology_maodun/seamless_chunks/p1_final.h264')
extract_valid_h264('content/14_etymology_maodun/seamless_chunks/p2_real.mp4', 'content/14_etymology_maodun/seamless_chunks/p2_final.h264')
