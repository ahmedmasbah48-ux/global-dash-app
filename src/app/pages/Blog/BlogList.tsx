import { FC, useEffect, useState } from 'react'
import { KTSVG } from '../../../_metronic/helpers'
import { Link } from 'react-router-dom'
import { BlogProps } from '../../helpers/Props'
import { Loading } from '../../components/Loading/Loading'
import { HiOutlineRefresh } from 'react-icons/hi'
import { Pagination } from '@mui/material'
import { apiUrl, blogImgUrl } from '../../helpers/Helpers'
import { deleteNotify, frCustomeErrorNotify, formatDate } from '@mbs-dev/react-helpers'
import axios from 'axios'
import useApiRequest from '@mbs-dev/api-request'

const BlogList: FC = () => {

  const { apiRequest } = useApiRequest()
  const [blogs, setBlogs] = useState<BlogProps[]>([])
  const [isLoading, setIsLoading] = useState(false)


  // Pagination state
  const [isFilter, setIsFilter] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [filterCurrentPage, setFilterCurrentPage] = useState(1)
  const [filterTotalPages, setFilterTotalPages] = useState(1)

  // Filter state
  const [blogTitle, setBlogTitle] = useState('')
  const [postedBy, setPostedBy] = useState('')
  const [inputFilter, setInputFilter] = useState(false)

  const stored = localStorage.getItem('storedPage')
  useEffect(() => {
    if (stored) {
      setCurrentPage(Number(stored))
    }
  }, [])


  const fetchData = async () => {
    try {
      const response = await axios.get(`${apiUrl}/blogs.jsonld`, {
        params: {
          page: currentPage,
          itemsPerPage: 10
        },
        headers: {
          Accept: 'application/ld+json'
        }
      })
      if (response.status === 200) {
        setBlogs(response.data['hydra:member'])
        setTotalItems(response.data['hydra:totalItems'])
        setTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
      } else {
        frCustomeErrorNotify()
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  const filterData = async () => {
    setIsFilter(true)
    setIsLoading(true)

    try {
      const response = await axios.get(`${apiUrl}/blogs.jsonld`, {
        params: {
          title: blogTitle || '',
          // postedBy: blogTitle || '',
          page: filterCurrentPage,
          itemsPerPage: 10
        },
        headers: {
          Accept: 'application/ld+json'
        }
      })

      if (response.status === 200) {
        setIsLoading(false)
        setBlogs(response.data['hydra:member'])
        setFilterTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
      } else {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    } catch {
      frCustomeErrorNotify()
      setIsLoading(false)
    }
  }

  const DeleteBlog = async (blogId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/blogs/${blogId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        deleteNotify('blog')
        fetchData()
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  function handlePageChange(event: any, value: any) {
    setCurrentPage(value)
    localStorage.setItem('storedPage', String(value))
  }

  function handleFilterPageChange(event: any, value: any) {
    setFilterCurrentPage(value)
    localStorage.setItem('storedPage', String(value))
  }

  useEffect(() => {
    fetchData()
  }, [currentPage, totalItems])

  useEffect(() => {
    if (isFilter) {
      filterData()
    }
  }, [filterCurrentPage])

  useEffect(() => {
    if (blogTitle !== '') {
      setInputFilter(true)
    }
  }, [blogTitle])


  const resetFilter = () => {
    setBlogTitle('')
    // setPostedBy('')
    setIsFilter(false)
    setInputFilter(false)
    setCurrentPage(1)
    setFilterCurrentPage(1)
    localStorage.removeItem('storedPage')
    fetchData()
  }

  return (
    <>
      {/* Start Filter Card */}
      <div className={`card mb-4 py-5`}>

        <div className='card-body py-3'>
          <div className="container">
            <div className="row justify-content-start align-items-center">

              {/* <div className="col-md-6 col-lg-6 col-xl-2 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Auteur
                </label>
                <input
                  className="form-control "
                  type="text"
                  aria-label="Search"
                  placeholder='Auteur'
                  value={postedBy}
                  onChange={(e) => setPostedBy(e.target.value)} />

              </div> */}

              <div className="col-md-6 col-lg-6 col-xl-3 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Title
                </label>
                <input
                  className="form-control "
                  type="text"
                  aria-label="Search"
                  placeholder='Title'
                  value={blogTitle}
                  onChange={(e) => setBlogTitle(e.target.value)} />
              </div>

              <div className="reset-filter ">
                <div className="ico" onClick={resetFilter}>
                  <HiOutlineRefresh className='filter-icon sshadow' />
                </div>
              </div>

            </div>

            <div className="row justify-content-start align-items-center">
              <div className="col-md-6 col-lg-6 col-xl-2 col-12">
                {!isLoading ?
                  <>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6 '>
                    </label>
                    <button className='btn btn-light-primary me-3 fw-bold mt-4' onClick={filterData} disabled={!inputFilter} >
                      <KTSVG path='/media/icons/duotune/general/gen031.svg' className='svg-icon-2' />
                      Filtrer
                    </button>
                  </>
                  :
                  <div className="me-3 mt-4 d-flex justify-content-start">
                    <Loading />
                  </div>
                }
              </div>
            </div>
          </div>
        </div>

      </div>
      {/* End Filter Card */}


      <div className={`card`}>
        <div className='card-header border-0 pt-5'>
          <h3 className='card-title align-items-start flex-column'>
            <span className='card-label fw-bold fs-3 mb-1'>Liste Des Actus</span>
          </h3>
          <div className='card-toolbar'>
            <Link to='/blog/add-blog' className='btn btn-sm btn-light-primary'>
              <KTSVG path='/media/icons/duotune/arrows/arr075.svg' className='svg-icon-2' />
              Nouveau Actus
            </Link>
          </div>
        </div>
        <div className='card-body py-3'>
          <div className='table-responsive'>
            <table className='table align-middle gs-0 gy-4'>
              <thead>
                <tr className='fw-bold text-muted bg-light'>
                  <th className='ps-4 min-w-150px rounded-start'>Image</th>
                  {/* <th className='min-w-100px'>Auteur</th> */}
                  <th className='min-w-200px'>Title</th>
                  <th className='min-w-125px'>Date de Post</th>
                  <th className='min-w-100px text-end rounded-end pe-5'>Action</th>
                </tr>
              </thead>
              <tbody>
                {blogs.map((item, index) => {
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className='d-flex align-items-center'>
                          <div className='symbol symbol-50px'>
                            <img
                              src={`${blogImgUrl}/${item.image}`}
                              className='w-100'
                              alt=''
                            />
                          </div>
                        </div>
                      </td>

                      {/* <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {item.postedBy}
                        </span>
                      </td> */}
                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {item.title}
                        </span>
                      </td>

                      <td>
                        <span className='text-dark  text-primary d-block mb-1 fs-6'>
                          {formatDate(item.createdAt)}
                        </span>
                      </td>

                      <td className='text-end'>
                        <Link to={`/blog/update-blog/${item.id}`} className='btn btn-icon btn-light-primary btn-sm me-3'>
                          <i className='bi bi-pen-fill fs-4'></i>
                        </Link>
                        <button onClick={() => DeleteBlog(item.id)} className='btn btn-icon btn-light-danger btn-sm'>
                          <i className='bi bi-trash-fill fs-4'></i>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {
          isFilter
            ? <Pagination
              count={filterTotalPages}
              page={filterCurrentPage}
              color='primary'
              onChange={handleFilterPageChange}
              className='d-flex justify-content-center'
            />
            :
            <Pagination
              count={totalPages}
              page={currentPage}
              color='primary'
              onChange={handlePageChange}
              className='d-flex justify-content-center'
            />
        }
      </div>

      {/* Start Filter Card */}
      <div className={`card mt-2`}>

        <div className='card-body p-1'>
          <div className="container">
            <div className="row justify-content-center align-items-center">

              <div className="col-4 money">
                <input
                  type="text"
                  placeholder='Numéro de page'
                  min={1}
                  className='form-control form-control-lg form-control-dark'
                  onChange={(e) => {
                    const inputText = e.target.value
                    const numbersOnly = inputText.replace(/\D/g, '')
                    if (Number(numbersOnly) !== 0 && numbersOnly.length > 0 && Number(numbersOnly) <= Number(totalPages)) {
                      setCurrentPage(Number(numbersOnly))
                      localStorage.setItem('storedPage', numbersOnly)
                    }
                    e.target.value = numbersOnly
                  }} />
              </div>

            </div>
          </div>
        </div>

      </div>
      {/* End Filter Card */}
    </>
  )
}

export default BlogList